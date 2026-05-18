import { setTimeout as delay } from 'node:timers/promises';

const GITHUB_API_URL = 'https://api.github.com';
const GITHUB_TIMEOUT_MS = 10_000;
const MAX_RESULTS = 5;
const USER_REPOS_PER_PAGE = 100;
const CONTRIBUTORS_PER_PAGE = 100;
const CONCURRENCY_LIMIT = 5;

function parseRepoPath(repoPath) {
  if (!repoPath || typeof repoPath !== 'string') {
    const error = new Error('Query parameter "repo" is required');
    error.statusCode = 400;
    throw error;
  }

  const match = repoPath.trim().match(/^[^/\s]+\/[^/\s]+$/);

  if (!match) {
    const error = new Error(
      'Query parameter "repo" must look like "owner/repository"'
    );
    error.statusCode = 400;
    throw error;
  }

  return repoPath.trim();
}

function getGitHubHeaders(githubToken) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'book-server-lab-6',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  if (githubToken) {
    headers.Authorization = `Bearer ${githubToken}`;
  }

  return headers;
}

async function fetchGitHubJson(pathname, githubToken) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GITHUB_TIMEOUT_MS);

  try {
    const response = await fetch(`${GITHUB_API_URL}${pathname}`, {
      headers: getGitHubHeaders(githubToken),
      signal: controller.signal,
    });

    if (!response.ok) {
      const error = new Error(
        `GitHub API responded with status ${response.status}`
      );
      error.statusCode = response.status === 404 ? 404 : 502;
      throw error;
    }

    return response.json();
  } catch (error) {
    if (error.name === 'AbortError') {
      const timeoutError = new Error('GitHub API request timed out');
      timeoutError.statusCode = 504;
      throw timeoutError;
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

async function getAllContributors(repoPath, githubToken) {
  const contributors = [];

  for (let page = 1; ; page += 1) {
    const pageItems = await fetchGitHubJson(
      `/repos/${repoPath}/contributors?per_page=${CONTRIBUTORS_PER_PAGE}&page=${page}`,
      githubToken
    );

    if (!Array.isArray(pageItems) || pageItems.length === 0) {
      break;
    }

    contributors.push(...pageItems.filter((item) => item?.login));

    if (pageItems.length < CONTRIBUTORS_PER_PAGE) {
      break;
    }
  }

  return contributors;
}

async function getUserRepos(login, githubToken) {
  const repos = [];

  for (let page = 1; ; page += 1) {
    const pageItems = await fetchGitHubJson(
      `/users/${login}/repos?type=all&sort=updated&per_page=${USER_REPOS_PER_PAGE}&page=${page}`,
      githubToken
    );

    if (!Array.isArray(pageItems) || pageItems.length === 0) {
      break;
    }

    repos.push(...pageItems);

    if (pageItems.length < USER_REPOS_PER_PAGE) {
      break;
    }
  }

  return repos;
}

async function mapWithConcurrency(items, mapper, limit = CONCURRENCY_LIMIT) {
  const results = [];

  for (let index = 0; index < items.length; index += limit) {
    const batch = items.slice(index, index + limit);
    const batchResults = await Promise.all(batch.map(mapper));
    results.push(...batchResults);
    await delay(100);
  }

  return results;
}

function buildCandidateMapFromUserRepos(reposList, sourceRepo) {
  const candidateMap = new Map();

  for (const repos of reposList) {
    for (const repo of repos) {
      if (!repo?.full_name || repo.full_name === sourceRepo) {
        continue;
      }

      const existing = candidateMap.get(repo.full_name) || {
        fullName: repo.full_name,
        htmlUrl: repo.html_url,
        description: repo.description,
        watchers: repo.watchers_count || 0,
        stargazers: repo.stargazers_count || 0,
        candidateHits: 0,
      };

      existing.candidateHits += 1;
      candidateMap.set(repo.full_name, existing);
    }
  }

  return candidateMap;
}

async function calculateSharedContributorStats(
  sourceContributors,
  candidateMap,
  githubToken
) {
  const sourceLogins = new Set(
    sourceContributors.map((contributor) => contributor.login)
  );
  const candidates = [...candidateMap.values()]
    .sort(
      (left, right) =>
        right.candidateHits - left.candidateHits ||
        right.stargazers - left.stargazers ||
        right.watchers - left.watchers
    )
    .slice(0, 25);

  const scored = await mapWithConcurrency(candidates, async (candidate) => {
    const contributors = await getAllContributors(
      candidate.fullName,
      githubToken
    ).catch(() => []);
    const sharedContributors = contributors.filter((item) =>
      sourceLogins.has(item.login)
    ).length;

    return {
      fullName: candidate.fullName,
      htmlUrl: candidate.htmlUrl,
      description: candidate.description,
      sharedContributors,
    };
  });

  return scored
    .filter((item) => item.sharedContributors > 0)
    .sort((left, right) => right.sharedContributors - left.sharedContributors)
    .slice(0, MAX_RESULTS);
}

async function getSharedReposV1(repoPath, githubToken) {
  const sourceRepo = parseRepoPath(repoPath);
  const contributors = await getAllContributors(sourceRepo, githubToken);
  const userRepos = [];

  for (const contributor of contributors) {
    userRepos.push(await getUserRepos(contributor.login, githubToken));
  }

  const candidateMap = buildCandidateMapFromUserRepos(userRepos, sourceRepo);
  const related = await calculateSharedContributorStats(
    contributors,
    candidateMap,
    githubToken
  );

  return {
    repo: sourceRepo,
    contributorsAnalyzed: contributors.length,
    related,
  };
}

async function getSharedReposV2(repoPath, githubToken) {
  const sourceRepo = parseRepoPath(repoPath);
  const contributors = await getAllContributors(sourceRepo, githubToken);
  const userRepos = await mapWithConcurrency(contributors, (contributor) =>
    getUserRepos(contributor.login, githubToken)
  );
  const candidateMap = buildCandidateMapFromUserRepos(userRepos, sourceRepo);
  const related = await calculateSharedContributorStats(
    contributors,
    candidateMap,
    githubToken
  );

  return {
    repo: sourceRepo,
    contributorsAnalyzed: contributors.length,
    related,
  };
}

export { getSharedReposV1, getSharedReposV2, parseRepoPath };
