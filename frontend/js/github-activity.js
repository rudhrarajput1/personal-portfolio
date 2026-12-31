const educationCardForCurves = document.getElementById('education-card');
const educationCurveNamespace = 'http://www.w3.org/2000/svg';
let educationCurveTimer = null;

function educationCurvePoint(rect, groupRect, side, mobile) {
  const left = rect.left - groupRect.left;
  const top = rect.top - groupRect.top;

  if (side === 'top') {
    return { x: left + rect.width / 2, y: top - 1 };
  }
  if (side === 'bottom') {
    return { x: left + rect.width / 2, y: top + rect.height };
  }
  if (side === 'left' || (mobile && side === 'node')) {
    return { x: left - 15, y: top + rect.height / 2 };
  }
  if (side === 'right') {
    return { x: left + rect.width, y: top + rect.height / 2 };
  }
  return { x: left + rect.width / 2, y: top + rect.height / 2 };
}

function educationCurvePath(start, end) {
  const distance = Math.max(16, end.y - start.y);
  const handle = Math.min(42, distance * 0.45);
  return `M ${start.x} ${start.y} C ${start.x} ${start.y + handle}, ${end.x} ${end.y - handle}, ${end.x} ${end.y}`;
}

function appendEducationCurve(svg, pathData, className) {
  const path = document.createElementNS(educationCurveNamespace, 'path');
  path.setAttribute('class', className);
  path.setAttribute('d', pathData);
  svg.appendChild(path);
}

function appendEducationCurvePoint(svg, point) {
  const circle = document.createElementNS(educationCurveNamespace, 'circle');
  circle.setAttribute('class', 'education-cross-curve-point');
  circle.setAttribute('cx', String(point.x));
  circle.setAttribute('cy', String(point.y));
  circle.setAttribute('r', '2.5');
  svg.appendChild(circle);
}

function drawEducationCurves() {
  if (!educationCardForCurves || !educationCardForCurves.classList.contains('is-open')) return;

  const mobile = window.matchMedia('(max-width: 640px)').matches;
  const groups = Array.from(educationCardForCurves.querySelectorAll('.education-learning-group'));

  groups.forEach((group, groupIndex) => {
    const groupRect = group.getBoundingClientRect();
    const width = Math.ceil(groupRect.width + 24);
    const height = Math.ceil(groupRect.height);
    if (width <= 24 || height === 0) return;

    let svg = group.querySelector('.education-curve-layer');
    if (!svg) {
      svg = document.createElementNS(educationCurveNamespace, 'svg');
      svg.classList.add('education-curve-layer');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('preserveAspectRatio', 'none');
      group.prepend(svg);
    }

    svg.setAttribute('viewBox', `-24 0 ${width} ${height}`);
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));
    svg.replaceChildren();

    const stage = group.querySelector('.education-workflow-node');
    const stageRect = stage.getBoundingClientRect();
    const stageOrigin = educationCurvePoint(stageRect, groupRect, 'bottom', mobile);
    const columns = Array.from(group.querySelectorAll('.education-topic-column'));

    columns.forEach((column) => {
      const nodes = Array.from(column.querySelectorAll('.education-topic-node'));
      if (nodes.length === 0) return;

      const firstRect = nodes[0].getBoundingClientRect();
      const firstPort = educationCurvePoint(firstRect, groupRect, mobile ? 'node' : 'top', mobile);
      appendEducationCurve(svg, educationCurvePath(stageOrigin, firstPort), 'education-curve');

      for (let index = 1; index < nodes.length; index += 1) {
        const previousRect = nodes[index - 1].getBoundingClientRect();
        const currentRect = nodes[index].getBoundingClientRect();
        const start = educationCurvePoint(previousRect, groupRect, mobile ? 'node' : 'bottom', mobile);
        const end = educationCurvePoint(currentRect, groupRect, mobile ? 'node' : 'top', mobile);
        const previousLabel = nodes[index - 1].textContent.trim();
        const currentLabel = nodes[index].textContent.trim();
        const skipConnector = groupIndex === groups.length - 1
          && ((previousLabel === 'LangChain' && currentLabel === 'CrewAI')
            || (previousLabel === 'LangGraph' && currentLabel === 'MCP (Model Context Protocol)'));
        if (skipConnector) continue;
        appendEducationCurve(svg, educationCurvePath(start, end), 'education-curve');
      }
    });

    if (groupIndex !== groups.length - 1) return;

    const nodes = Array.from(group.querySelectorAll('.education-topic-node'));
    const githubNode = group.querySelector('.education-github-topic');
    const githubRect = githubNode.getBoundingClientRect();
    const sources = ['CrewAI', 'MCP (Model Context Protocol)'];

    sources.forEach((label, index) => {
      const source = nodes.find((node) => node.textContent.trim() === label);
      if (!source) return;

      const sourceRect = source.getBoundingClientRect();
      const start = educationCurvePoint(sourceRect, groupRect, mobile ? 'left' : 'bottom', mobile);
      const targetY = githubRect.top - groupRect.top + githubRect.height * (index === 0 ? 0.34 : 0.68);
      const target = {
        x: githubRect.left - groupRect.left - 2,
        y: targetY,
      };
      let pathData;

      if (mobile) {
        const outsideX = -12 - index * 8;
        const midway = start.y + (target.y - start.y) * 0.55;
        pathData = `M ${start.x} ${start.y} C ${outsideX} ${start.y}, ${outsideX} ${midway - 20}, ${outsideX} ${midway} C ${outsideX} ${target.y - 20}, ${target.x - 18} ${target.y}, ${target.x} ${target.y}`;
      } else {
        pathData = `M ${start.x} ${start.y} C ${start.x} ${start.y + 12}, ${target.x - 24} ${target.y}, ${target.x} ${target.y}`;
      }

      appendEducationCurve(svg, pathData, 'education-curve education-cross-curve');
      appendEducationCurvePoint(svg, start);
      appendEducationCurvePoint(svg, target);
    });
  });
}

function scheduleEducationCurveDraw(delay) {
  if (educationCurveTimer) window.clearTimeout(educationCurveTimer);
  educationCurveTimer = window.setTimeout(() => {
    educationCurveTimer = null;
    drawEducationCurves();
  }, delay);
}

if (educationCardForCurves) {
  const educationOpenObserver = new MutationObserver(() => {
    if (educationCardForCurves.classList.contains('is-open')) {
      scheduleEducationCurveDraw(1300);
    }
  });
  educationOpenObserver.observe(educationCardForCurves, { attributes: true, attributeFilter: ['class'] });

  window.addEventListener('resize', () => scheduleEducationCurveDraw(120));

  if ('ResizeObserver' in window) {
    const educationResizeObserver = new ResizeObserver(() => scheduleEducationCurveDraw(1300));
    educationCardForCurves.querySelectorAll('.education-learning-group').forEach((group) => {
      educationResizeObserver.observe(group);
    });
  }
}

const githubUsername = 'rudhrarajput1';
const githubToggle = document.getElementById('education-github-toggle');
const githubPanel = document.getElementById('education-github-panel');
const githubGroup = githubToggle ? githubToggle.closest('.education-learning-group') : null;

if (githubToggle && githubPanel && githubGroup) {
  const githubClose = document.getElementById('education-github-close');
  const githubStatus = document.getElementById('education-github-status');
  const githubContent = document.getElementById('education-github-content');
  const githubCalendarSection = githubPanel.querySelector('.github-calendar-section');
  const githubCalendar = document.getElementById('education-github-calendar');
  const githubCalendarMonths = document.getElementById('education-github-months');
  const githubActivityList = document.getElementById('education-github-activity-list');
  const githubStats = githubPanel.querySelector('.github-stats');
  let loading = false;
  let hasLoaded = false;

  function errorMessage(error) {
    return error instanceof Error ? error.message : String(error);
  }

  function localDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  async function fetchGitHubJson(url) {
    const response = await fetch(url, {
      headers: { Accept: 'application/vnd.github+json' },
    });

    if (!response.ok) {
      let detail = response.statusText;
      try {
        const body = await response.json();
        detail = body.message || detail;
      } catch {
        detail = response.statusText;
      }
      throw new Error(`GitHub API ${response.status}: ${detail}`);
    }

    return response.json();
  }

  async function fetchContributionCalendar(year) {
    const from = `${year}-01-01`;
    const to = `${year}-12-31`;
    const url = new URL(`https://github.com/users/${githubUsername}/contributions`);
    url.searchParams.set('from', from);
    url.searchParams.set('to', to);
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`GitHub calendar ${response.status}: ${response.statusText}`);
    }

    return response.text();
  }

  function countUrl(type, query) {
    const url = new URL(`https://api.github.com/search/${type}`);
    url.searchParams.set('q', query);
    url.searchParams.set('per_page', '1');
    return url;
  }

  function updateMetric(id, result, errors, label) {
    const value = document.getElementById(id);
    const bar = document.getElementById(`${id}-bar`);

    if (result.status === 'fulfilled' && Number.isFinite(result.value.total_count)) {
      value.textContent = result.value.total_count.toLocaleString();
      value.dataset.count = String(result.value.total_count);
      return;
    }

    value.textContent = 'Unavailable';
    value.dataset.count = '';
    const reason = result.status === 'rejected'
      ? result.reason
      : new Error('GitHub returned an unexpected count response.');
    errors.push(`${label}: ${errorMessage(reason)}`);
    console.error(`Unable to load GitHub ${label.toLowerCase()}`, reason);
    if (bar) bar.style.width = '0%';
  }

  function eventDetails(event) {
    const payload = event.payload || {};
    const repoName = event.repo && event.repo.name ? event.repo.name : '';

    switch (event.type) {
      case 'PushEvent':
        return { title: 'Pushed commits', url: repoName ? `https://github.com/${repoName}` : '' };
      case 'PullRequestEvent': {
        const pullRequest = payload.pull_request || {};
        const action = payload.action === 'closed' && pullRequest.merged ? 'merged' : payload.action || 'updated';
        return {
          title: `Pull request ${action}: ${pullRequest.title || 'Untitled'}`,
          url: pullRequest.html_url || '',
        };
      }
      case 'IssuesEvent':
        return {
          title: `Issue ${payload.action || 'updated'}: ${(payload.issue && payload.issue.title) || 'Untitled'}`,
          url: (payload.issue && payload.issue.html_url) || '',
        };
      case 'IssueCommentEvent':
        return {
          title: `Commented on issue: ${(payload.issue && payload.issue.title) || 'Untitled'}`,
          url: (payload.issue && payload.issue.html_url) || '',
        };
      case 'PullRequestReviewEvent':
        return {
          title: `Reviewed pull request: ${(payload.pull_request && payload.pull_request.title) || 'Untitled'}`,
          url: (payload.pull_request && payload.pull_request.html_url) || '',
        };
      case 'CreateEvent':
        return {
          title: `Created ${payload.ref_type || 'repository'}${payload.ref ? `: ${payload.ref}` : ''}`,
          url: repoName ? `https://github.com/${repoName}` : '',
        };
      case 'ReleaseEvent':
        return {
          title: `Published release: ${(payload.release && payload.release.name) || 'Untitled'}`,
          url: (payload.release && payload.release.html_url) || '',
        };
      default:
        return null;
    }
  }

  function safeGitHubUrl(value) {
    if (!value) return '';
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && url.hostname === 'github.com' ? url.href : '';
    } catch {
      return '';
    }
  }

  function renderActivity(events) {
    const fragment = document.createDocumentFragment();
    let renderedCount = 0;

    events.forEach((event) => {
      if (renderedCount >= 8) return;
      const details = eventDetails(event);
      if (!details) return;

      const item = document.createElement('li');
      item.className = 'github-activity-item';
      const text = document.createElement('div');
      const url = safeGitHubUrl(details.url);

      if (url) {
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = details.title;
        text.appendChild(link);
      } else {
        text.textContent = details.title;
      }

      const repo = document.createElement('span');
      repo.className = 'github-activity-repo';
      repo.textContent = event.repo && event.repo.name ? event.repo.name : 'GitHub';
      text.appendChild(repo);

      const time = document.createElement('time');
      const date = new Date(event.created_at);
      time.dateTime = event.created_at;
      time.textContent = Number.isNaN(date.getTime())
        ? ''
        : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date);

      item.append(text, time);
      fragment.appendChild(item);
      renderedCount += 1;
    });

    if (renderedCount === 0) {
      const empty = document.createElement('li');
      empty.className = 'github-activity-item';
      empty.textContent = 'No recent public activity was found.';
      fragment.appendChild(empty);
    }

    githubActivityList.replaceChildren(fragment);
  }

  function renderCalendar(markup, year) {
    const documentFragment = new DOMParser().parseFromString(markup, 'text/html');
    const table = documentFragment.querySelector('.ContributionCalendar-grid');
    const summary = documentFragment.querySelector('#js-contribution-activity-description');
    const summaryText = summary ? summary.textContent.replace(/\s+/g, ' ').trim() : '';
    const countMatch = summaryText.match(/([\d,]+)\s+contributions?/i);

    if (!table || !countMatch) {
      throw new Error('GitHub did not return a readable contribution calendar.');
    }

    const count = Number(countMatch[1].replace(/,/g, ''));
    const rows = Array.from(table.querySelectorAll('tbody tr')).map((row) =>
      Array.from(row.children)
        .filter((cell) => cell.tagName === 'TD')
        .slice(1)
    );
    const weekCount = Math.max(...rows.map((row) => row.length));

    if (rows.length !== 7 || weekCount === 0) {
      throw new Error('GitHub returned an incomplete contribution calendar.');
    }

    githubCalendarMonths.style.gridTemplateColumns = `24px repeat(${weekCount}, 9px)`;
    const monthHeaders = Array.from(table.querySelectorAll('thead tr:first-child > td')).slice(1);
    let firstWeekColumn = 2;
    const monthFragment = document.createDocumentFragment();

    monthHeaders.forEach((header) => {
      const month = header.querySelector('[aria-hidden="true"]');
      const span = Number(header.getAttribute('colspan') || 1);
      if (month && month.textContent.trim()) {
        const label = document.createElement('span');
        label.textContent = month.textContent.trim();
        label.style.gridColumn = `${firstWeekColumn} / span ${span}`;
        monthFragment.appendChild(label);
      }
      firstWeekColumn += span;
    });
    githubCalendarMonths.replaceChildren(monthFragment);

    const tooltipLabels = new Map(
      Array.from(documentFragment.querySelectorAll('tool-tip[for]'), (tooltip) => [
        tooltip.getAttribute('for'),
        tooltip.textContent.trim(),
      ])
    );
    const cells = document.createDocumentFragment();

    for (let week = 0; week < weekCount; week += 1) {
      for (let weekday = 0; weekday < 7; weekday += 1) {
        const sourceCell = rows[weekday][week];
        const cell = document.createElement('span');
        cell.className = 'github-calendar-day';

        if (sourceCell && sourceCell.dataset.date) {
          cell.dataset.level = sourceCell.dataset.level || '0';
          cell.title = tooltipLabels.get(sourceCell.id) || sourceCell.dataset.date;
          cell.setAttribute('aria-hidden', 'true');
        } else {
          cell.classList.add('github-calendar-empty');
          cell.setAttribute('aria-hidden', 'true');
        }

        cells.appendChild(cell);
      }
    }

    githubCalendar.replaceChildren(cells);
    githubCalendar.setAttribute(
      'aria-label',
      `${count.toLocaleString()} GitHub contributions in ${year}`
    );
    document.getElementById('education-github-contribution-count').textContent =
      `${count.toLocaleString()} contributions`;
  }

  function updateChartBars() {
    const values = Array.from(githubStats.querySelectorAll('[data-count]'))
      .map((value) => Number(value.dataset.count))
      .filter((value) => Number.isFinite(value));
    const maximum = Math.max(1, ...values);

    githubStats.querySelectorAll('[data-count]').forEach((value) => {
      const bar = document.getElementById(`${value.id}-bar`);
      const count = Number(value.dataset.count);
      bar.style.width = `${Math.max(0, (count / maximum) * 100)}%`;
    });
  }

  async function loadGitHubActivity() {
    if (loading || hasLoaded) return;
    loading = true;
    githubCalendarSection.hidden = false;
    githubStatus.textContent = 'Loading live GitHub activity...';

    const today = new Date();
    const year = today.getFullYear();
    const start = `${year}-01-01`;
    const end = localDateString(today);
    const dateRange = `${start}..${end}`;
    const tasks = [
      fetchGitHubJson(countUrl('commits', `author:${githubUsername} committer-date:${dateRange}`)),
      fetchGitHubJson(countUrl('issues', `is:pr author:${githubUsername} created:${dateRange}`)),
      fetchGitHubJson(countUrl('issues', `is:issue author:${githubUsername} created:${dateRange}`)),
      fetchGitHubJson(`https://api.github.com/users/${githubUsername}/events?per_page=100`),
      fetchContributionCalendar(year),
    ];

    const results = await Promise.allSettled(tasks);
    const errors = [];
    updateMetric('education-github-commits', results[0], errors, 'Commits');
    updateMetric('education-github-pull-requests', results[1], errors, 'Pull requests');
    updateMetric('education-github-issues', results[2], errors, 'Issues');
    updateChartBars();

    if (results[3].status === 'fulfilled' && Array.isArray(results[3].value)) {
      renderActivity(results[3].value);
    } else {
      const reason = results[3].status === 'rejected'
        ? results[3].reason
        : new Error('GitHub returned an unexpected activity response.');
      errors.push(`Recent activity: ${errorMessage(reason)}`);
      console.error('Unable to load recent GitHub activity', reason);
      const item = document.createElement('li');
      item.className = 'github-activity-item';
      item.textContent = 'Recent public activity is unavailable.';
      githubActivityList.replaceChildren(item);
    }

    if (results[4].status === 'fulfilled') {
      try {
        renderCalendar(results[4].value, year);
      } catch (error) {
        errors.push(`Contribution calendar: ${errorMessage(error)}`);
        console.error('Unable to render the GitHub contribution calendar', error);
        githubCalendarSection.hidden = true;
      }
    } else {
      errors.push(`Contribution calendar: ${errorMessage(results[4].reason)}`);
      console.error('Unable to load the GitHub contribution calendar', results[4].reason);
      githubCalendarSection.hidden = true;
    }

    const loadedCount = results.filter((result) => result.status === 'fulfilled').length;
    if (loadedCount > 0) {
      githubContent.hidden = false;
      githubStatus.textContent = errors.length
        ? `Some public GitHub data could not be loaded: ${errors.join(' | ')}`
        : `Public GitHub activity for ${year}. Private activity is not included.`;
      hasLoaded = errors.length === 0;
    } else {
      githubStatus.textContent = `Unable to load GitHub activity. ${errors.join(' | ')}`;
    }

    loading = false;
  }

  function setExpanded(isExpanded) {
    githubToggle.setAttribute('aria-expanded', String(isExpanded));
    githubPanel.hidden = !isExpanded;
    githubGroup.classList.toggle('is-github-expanded', isExpanded);

    if (isExpanded) {
      loadGitHubActivity();
    } else {
      githubToggle.focus();
    }
  }

  githubToggle.addEventListener('click', () => {
    setExpanded(githubToggle.getAttribute('aria-expanded') !== 'true');
  });

  githubClose.addEventListener('click', () => {
    setExpanded(false);
  });
}
