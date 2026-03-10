# Watchtower — Project Memory

## Overview
AI-powered infrastructure monitoring agent. Watches your deployed sites, repos, and services — alerts you when things break with AI-generated diagnoses and suggested fixes.

## Tech Stack
- Next.js 16 (App Router)
- Tailwind CSS
- TypeScript
- Vercel (deployment)

## Status
- **v1**: Shipped March 10, 2026
- **URL**: https://watchtower-lilac.vercel.app
- **Repo**: https://github.com/frankthehunk/watchtower

## Current Features
- Asset status dashboard with uptime/latency/error metrics
- Mock alert feed with AI diagnoses
- Suggested fix recommendations

## Next Steps
1. Add real GitHub API integration (check PR status, CI runs)
2. Add Vercel API integration (deployment status)
3. Add actual monitoring cron job
4. Add iMessage notifications for critical alerts

## Architecture
- Static dashboard with mock data for v1
- Real integration would need:
  - GitHub API token for repo monitoring
  - Vercel API for deployment status
  - Cron job to poll APIs regularly
  - iMessage/Telegram integration for alerts
