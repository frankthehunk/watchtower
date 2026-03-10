import { NextResponse } from 'next/server';

// List of repos to monitor
const REPOS = ['frankthehunk/agent-dashboard', 'frankthehunk/watchtower'];

export async function GET() {
  try {
    const repoData = await Promise.all(
      REPOS.map(async (repo) => {
        // Get latest commit
        const commitRes = await fetch(
          `https://api.github.com/repos/${repo}/commits?per_page=1`,
          {
            headers: {
              'Accept': 'application/vnd.github.v3+json',
            },
          }
        );
        
        // Get workflow runs (CI status)
        const workflowRes = await fetch(
          `https://api.github.com/repos/${repo}/actions/runs?per_page=1`,
          {
            headers: {
              'Accept': 'application/vnd.github.v3+json',
            },
          }
        );
        
        const commitData = await commitRes.json();
        const workflowData = await workflowRes.json();
        
        const latestCommit = commitData[0] || null;
        const latestWorkflow = workflowData.runs?.[0] || null;
        
        return {
          repo,
          name: repo.split('/')[1],
          latestCommit: latestCommit ? {
            sha: latestCommit.sha?.slice(0, 7),
            message: latestCommit.commit?.message?.split('\n')[0],
            author: latestCommit.commit?.author?.name,
            date: latestCommit.commit?.author?.date,
            url: latestCommit.html_url,
          } : null,
          ciStatus: latestWorkflow ? {
            name: latestWorkflow.name,
            conclusion: latestWorkflow.conclusion,
            branch: latestWorkflow.head_branch,
            url: latestWorkflow.html_url,
          } : null,
        };
      })
    );
    
    return NextResponse.json({ repos: repoData });
  } catch (error) {
    console.error('GitHub API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch GitHub data' },
      { status: 500 }
    );
  }
}
