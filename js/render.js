/**
 * Safe DOM API Renderer (Zero innerHTML)
 * Builds all portfolio sections dynamically from PORTFOLIO_DATA.
 */

import { PORTFOLIO_DATA } from './data.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'className') {
      node.className = value;
    } else if (key === 'textContent') {
      node.textContent = value;
    } else if (key === 'dataset' && typeof value === 'object') {
      for (const [dKey, dVal] of Object.entries(value)) {
        node.dataset[dKey] = dVal;
      }
    } else if (value === true) {
      node.setAttribute(key, '');
    } else {
      node.setAttribute(key, String(value));
    }
  }
  for (const child of children) {
    if (child === null || child === undefined) continue;
    if (typeof child === 'string') {
      node.appendChild(document.createTextNode(child));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

function svgEl(tag, attrs = {}, children = []) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null) continue;
    node.setAttribute(key, String(value));
  }
  for (const child of children) {
    if (child) node.appendChild(child);
  }
  return node;
}

/* --------------------------------------------------------------------------
   Reusable Monochrome SVG Icons & Vector Patterns
   -------------------------------------------------------------------------- */
function createContactIcon(type) {
  const baseAttrs = {
    class: 'card-link-icon',
    viewBox: '0 0 24 24',
    width: '20',
    height: '20',
    'aria-hidden': 'true'
  };

  if (type === 'github') {
    return svgEl('svg', { ...baseAttrs, fill: 'currentColor' }, [
      svgEl('path', {
        d: 'M12 2C6.477 2 2 6.59 2 12.253c0 4.53 2.865 8.374 6.839 9.73.5.095.682-.222.682-.493 0-.243-.009-.887-.014-1.741-2.782.62-3.369-1.375-3.369-1.375-.454-1.183-1.11-1.498-1.11-1.498-.908-.637.069-.624.069-.624 1.003.073 1.531 1.057 1.531 1.057.892 1.568 2.341 1.115 2.91.853.091-.663.349-1.116.635-1.373-2.22-.26-4.555-1.139-4.555-5.069 0-1.12.39-2.036 1.029-2.753-.103-.26-.446-1.304.098-2.718 0 0 .84-.276 2.75 1.051A9.38 9.38 0 0 1 12 6.96c.85.004 1.705.118 2.504.346 1.909-1.327 2.747-1.051 2.747-1.051.546 1.414.202 2.458.1 2.718.64.717 1.028 1.633 1.028 2.753 0 3.94-2.339 4.806-4.566 5.06.359.317.678.943.678 1.901 0 1.373-.012 2.48-.012 2.817 0 .274.18.594.688.493C19.138 20.623 22 16.782 22 12.253 22 6.59 17.523 2 12 2Z'
      })
    ]);
  }

  if (type === 'linkedin') {
    return svgEl('svg', { ...baseAttrs, fill: 'currentColor' }, [
      svgEl('path', {
        d: 'M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM8.34 18H5.67v-8h2.67v8ZM7 8.85a1.55 1.55 0 1 1 0-3.1 1.55 1.55 0 0 1 0 3.1ZM18.33 18h-2.66v-4.24c0-1.01-.02-2.31-1.41-2.31-1.41 0-1.63 1.1-1.63 2.24V18H9.97v-8h2.55v1.09h.04c.36-.67 1.22-1.38 2.52-1.38 2.7 0 3.25 1.77 3.25 4.08V18Z'
      })
    ]);
  }

  return svgEl(
    'svg',
    {
      ...baseAttrs,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    },
    [
      svgEl('rect', { x: '3', y: '5', width: '18', height: '14', rx: '2' }),
      svgEl('path', { d: 'm3.5 6.5 8.5 6 8.5-6' })
    ]
  );
}

function createAvatarTopoSvg() {
  const paths = [
    'M-10 38 C 34 22, 62 56, 108 42 C 154 28, 192 52, 240 34 C 282 18, 315 38, 350 26',
    'M-10 56 C 38 40, 74 72, 118 58 C 168 42, 204 68, 252 48 C 292 32, 324 54, 350 44',
    'M-10 76 C 42 58, 80 90, 128 74 C 178 58, 212 84, 260 66 C 296 52, 326 70, 350 62',
    'M-10 98 C 46 82, 86 108, 138 92 C 186 78, 222 102, 268 86 C 304 74, 330 88, 350 82',
    'M-10 120 C 52 104, 92 126, 146 112 C 194 98, 232 118, 278 106 C 310 96, 332 108, 350 104',
    'M18 14 C 54 28, 80 8, 122 20 C 166 32, 206 10, 250 22 C 286 32, 318 14, 344 18'
  ];

  return svgEl(
    'svg',
    {
      class: 'card-avatar-topo',
      viewBox: '0 0 340 140',
      fill: 'none',
      preserveAspectRatio: 'none',
      'aria-hidden': 'true'
    },
    paths.map((d, idx) =>
      svgEl('path', {
        d,
        stroke: idx % 2 === 0 ? 'currentColor' : 'var(--accent-topo-secondary)',
        'stroke-width': '1.1',
        'stroke-linecap': 'round'
      })
    )
  );
}

function createRightTopoPanelSvg() {
  const contourPaths = [
    'M-8 14 C 20 2, 46 28, 76 16 C 106 4, 128 34, 162 18 C 186 6, 206 20, 224 10',
    'M-8 26 C 24 14, 52 42, 82 28 C 114 14, 134 46, 168 30 C 192 18, 210 34, 224 24',
    'M-8 40 C 28 28, 56 56, 88 42 C 120 28, 140 60, 174 44 C 198 32, 212 46, 224 38',
    'M-8 54 C 32 42, 60 68, 94 56 C 126 44, 146 72, 180 58 C 202 48, 214 60, 224 52',
    'M-8 68 C 36 58, 66 80, 100 70 C 132 60, 152 84, 186 72 C 206 64, 216 74, 224 68',
    'M22 80 C 46 66, 72 78, 98 64 C 124 50, 144 64, 170 50',
    'M6 6 C 34 18, 62 -4, 92 10 C 122 24, 146 -2, 182 12'
  ];

  return svgEl(
    'svg',
    {
      viewBox: '0 0 216 76',
      fill: 'none',
      preserveAspectRatio: 'xMidYMid slice',
      'aria-hidden': 'true'
    },
    [
      ...contourPaths.map((d, i) =>
        svgEl('path', {
          d,
          stroke: i % 2 === 0 ? 'currentColor' : 'var(--accent-topo-secondary)',
          'stroke-width': '1.05',
          'stroke-linecap': 'round'
        })
      ),
      svgEl('ellipse', {
        cx: '44',
        cy: '52',
        rx: '14',
        ry: '9',
        stroke: 'currentColor',
        'stroke-width': '1'
      }),
      svgEl('ellipse', {
        cx: '44',
        cy: '52',
        rx: '7',
        ry: '4.5',
        stroke: 'currentColor',
        'stroke-width': '1'
      }),
      svgEl('ellipse', {
        cx: '154',
        cy: '28',
        rx: '18',
        ry: '11',
        stroke: 'currentColor',
        'stroke-width': '1'
      }),
      svgEl('ellipse', {
        cx: '154',
        cy: '28',
        rx: '9',
        ry: '5.5',
        stroke: 'currentColor',
        'stroke-width': '1'
      })
    ]
  );
}

function createArrowIcon(direction) {
  const pathD = direction === 'left' ? 'M15 18l-6-6 6-6' : 'M9 6l6 6-6 6';
  return svgEl(
    'svg',
    {
      viewBox: '0 0 24 24',
      width: '16',
      height: '16',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true'
    },
    [
      svgEl('path', { d: direction === 'left' ? 'M19 12H5' : 'M5 12h14' }),
      svgEl('path', { d: pathD })
    ]
  );
}

/* --------------------------------------------------------------------------
   Section Renderers
   -------------------------------------------------------------------------- */
function renderHeroCard() {
  const mount = document.getElementById('hero-card-mount');
  if (!mount) return;
  const { profile } = PORTFOLIO_DATA;

  const avatarFigure = el('figure', { className: 'card-avatar-figure' }, [
    el('img', {
      className: 'avatar-img avatar-img--dark',
      src: profile.avatarDark,
      alt: profile.avatarAlt,
      width: 720,
      height: 571,
      decoding: 'sync',
      fetchpriority: 'high'
    }),
    el('img', {
      className: 'avatar-img avatar-img--light',
      src: profile.avatarLight,
      alt: profile.avatarAlt,
      width: 720,
      height: 571,
      decoding: 'sync',
      fetchpriority: 'high'
    })
  ]);

  const avatarStage = el('div', { className: 'card-avatar-stage' }, [
    createAvatarTopoSvg(),
    avatarFigure
  ]);

  const identityCol = el('div', { className: 'card-identity' }, [
    avatarStage,
    el('div', { className: 'card-identity__text' }, [
      el('h1', { className: 'card-name', textContent: profile.brandName }),
      el('p', { className: 'card-role', textContent: profile.role }),
      el('p', { className: 'card-subrole', textContent: profile.subrole })
    ])
  ]);

  const contactList = el(
    'ul',
    { className: 'card-links', role: 'list' },
    profile.contacts.map((contact) =>
      el('li', {}, [
        el(
          'a',
          {
            className: 'card-link-item',
            href: contact.href,
            target: contact.external ? '_blank' : null,
            rel: contact.external ? 'noopener noreferrer' : null
          },
          [
            createContactIcon(contact.icon),
            el('span', { textContent: contact.label })
          ]
        )
      ])
    )
  );

  const qrSvg = svgEl(
    'svg',
    {
      class: 'card-qr-svg',
      viewBox: '-1 -1 27 27',
      role: 'img',
      'aria-label': `QR Code para ${profile.qrTargetUrl}`
    },
    [svgEl('path', { d: profile.qrSvgPath, fill: 'currentColor' })]
  );

  const visualStrip = el('div', { className: 'card-visual-strip' }, [
    el('div', { className: 'card-topo-panel' }, [createRightTopoPanelSvg()]),
    el(
      'a',
      {
        className: 'card-qr-link',
        href: profile.qrTargetUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
        'aria-label': profile.qrLabel
      },
      [qrSvg]
    )
  ]);

  const footerStrip = el('div', { className: 'card-footer-strip' }, [
    el('span', { textContent: profile.location }),
    el('span', { className: 'card-footer-domain', textContent: profile.domain })
  ]);

  const metaCol = el('div', { className: 'card-meta' }, [
    contactList,
    el('div', { className: 'card-lower' }, [visualStrip, footerStrip])
  ]);

  const card = el('article', { className: 'business-card' }, [
    el('div', { className: 'business-card__frame' }, [
      identityCol,
      el('div', { className: 'business-card__divider', 'aria-hidden': 'true' }),
      metaCol
    ])
  ]);

  mount.replaceChildren(card);
}

function renderAboutSection() {
  const mount = document.getElementById('about-mount');
  if (!mount) return;
  const { about } = PORTFOLIO_DATA;

  const heading = el('h2', { className: 'about-heading' });
  about.headingLines.forEach((line, index) => {
    heading.appendChild(document.createTextNode(line));
    if (index < about.headingLines.length - 1) {
      heading.appendChild(document.createElement('br'));
    }
  });

  const paragraphs = el(
    'div',
    { className: 'about-paragraphs' },
    about.paragraphs.map((text) => el('p', { textContent: text }))
  );

  const tags = el(
    'ul',
    { className: 'tag-list', role: 'list', 'aria-label': 'Principais tecnologias' },
    about.tags.map((tag) =>
      el('li', {}, [el('span', { className: 'tag', textContent: tag })])
    )
  );

  const nextLink = el(
    'a',
    { className: 'section-next-link', href: about.nextLink.href },
    [
      el('span', { textContent: about.nextLink.label }),
      el('span', {
        className: 'section-next-link__arrow',
        'aria-hidden': 'true',
        textContent: '→'
      })
    ]
  );

  mount.replaceChildren(
    el('p', { className: 'section-kicker', textContent: about.kicker }),
    heading,
    paragraphs,
    tags,
    nextLink
  );
}

function renderEducationSection() {
  const mount = document.getElementById('education');
  if (!mount) return;
  const { education } = PORTFOLIO_DATA;

  const list = el(
    'ol',
    { className: 'timeline', role: 'list' },
    education.items.map((item) => {
      const nodeContent = item.type === 'future' ? '?' : '';
      const rail = el('div', { className: 'timeline-rail', 'aria-hidden': 'true' }, [
        el('span', { className: 'timeline-node', textContent: nodeContent })
      ]);

      const bodyChildren = [];

      if (item.statusLabel) {
        bodyChildren.push(
          el('div', { className: 'timeline-status' }, [
            el('span', { className: 'timeline-status__dot', 'aria-hidden': 'true' }),
            el('span', { textContent: item.statusLabel })
          ])
        );
      }

      const headerChildren = [
        el('h3', { className: 'timeline-title', textContent: item.title })
      ];
      if (item.badge) {
        headerChildren.push(
          el('span', { className: 'timeline-badge', textContent: item.badge })
        );
      } else if (item.period) {
        headerChildren.push(
          el('span', { className: 'timeline-period', textContent: item.period })
        );
      }

      bodyChildren.push(el('div', { className: 'timeline-header' }, headerChildren));

      if (item.subtitle) {
        bodyChildren.push(
          el('p', { className: 'timeline-subtitle', textContent: item.subtitle })
        );
      }

      if (item.description) {
        bodyChildren.push(
          el('p', { className: 'timeline-desc', textContent: item.description })
        );
      }

      return el(
        'li',
        { className: `timeline-item timeline-item--${item.type}` },
        [rail, el('div', { className: 'timeline-body' }, bodyChildren)]
      );
    })
  );

  mount.replaceChildren(
    el('p', { className: 'section-kicker', textContent: education.kicker }),
    list
  );
}

function renderExperienceSection() {
  const mount = document.getElementById('experience-mount');
  if (!mount || !PORTFOLIO_DATA.experiences) return;
  const { experiences } = PORTFOLIO_DATA;

  const totalCards = experiences.items.length;
  const totalPadded = String(totalCards).padStart(2, '0');

  const header = el('div', { className: 'projects-header' }, [
    el('div', {}, [
      el('p', { className: 'section-kicker', textContent: experiences.kicker }),
      el('h2', { className: 'section-title', textContent: experiences.title })
    ]),
    el('div', { className: 'projects-controls' }, [
      el('span', {
        id: 'experience-counter',
        className: 'projects-counter',
        'aria-live': 'polite',
        textContent: `01 — ${totalPadded}`
      }),
      el('div', { className: 'projects-nav-buttons' }, [
        el(
          'button',
          {
            type: 'button',
            id: 'experience-prev',
            className: 'rail-btn',
            'aria-label': 'Experiência anterior',
            disabled: true
          },
          [createArrowIcon('left')]
        ),
        el(
          'button',
          {
            type: 'button',
            id: 'experience-next',
            className: 'rail-btn',
            'aria-label': 'Próxima experiência'
          },
          [createArrowIcon('right')]
        )
      ])
    ])
  ]);

  const cards = experiences.items.map((exp) => {
    const statusChildren = [];
    if (exp.current || exp.statusLabel) {
      statusChildren.push(
        el('span', { className: 'experience-card__status-dot', 'aria-hidden': 'true' }),
        el('span', { textContent: exp.statusLabel || 'ATUAL' })
      );
    } else if (exp.period) {
      statusChildren.push(el('span', { textContent: exp.period }));
    }

    const statusBadge = el(
      'div',
      {
        className:
          exp.current || exp.statusLabel
            ? 'experience-card__status'
            : 'experience-card__status experience-card__status--past'
      },
      statusChildren
    );

    const bulletsList = el(
      'ul',
      { className: 'experience-card__bullets', role: 'list' },
      (exp.bullets || []).map((bullet) => el('li', { textContent: bullet }))
    );

    const tagsList = el(
      'ul',
      {
        className: 'experience-card__tags',
        role: 'list',
        'aria-label': `Tecnologias em ${exp.role}`
      },
      (exp.tags || []).map((tag) =>
        el('li', {}, [el('span', { className: 'tag', textContent: tag })])
      )
    );

    const cardChildren = [
      statusBadge,
      el('h3', { className: 'experience-card__role', textContent: exp.role }),
      el('p', { className: 'experience-card__org', textContent: exp.organization })
    ];

    if (exp.period) {
      cardChildren.push(
        el('p', { className: 'experience-card__period', textContent: exp.period })
      );
    }

    cardChildren.push(bulletsList, tagsList);

    return el(
      'article',
      { className: 'experience-card', dataset: { experienceId: exp.id } },
      cardChildren
    );
  });

  const rail = el(
    'div',
    {
      id: 'experience-rail',
      className: 'experience-rail',
      role: 'region',
      'aria-label': 'Experiências profissionais e acadêmicas',
      tabindex: '0'
    },
    cards
  );

  const nextLink = el(
    'a',
    { className: 'section-next-link', href: experiences.nextLink.href },
    [
      el('span', { textContent: experiences.nextLink.label }),
      el('span', {
        className: 'section-next-link__arrow',
        'aria-hidden': 'true',
        textContent: '→'
      })
    ]
  );

  mount.replaceChildren(header, rail, nextLink);
}

function renderProjectsSection() {
  const mount = document.getElementById('projects-mount');
  if (!mount) return;
  const { projects } = PORTFOLIO_DATA;

  const totalCards = projects.items.length + 1; // Includes fixed placeholder card
  const totalPadded = String(totalCards).padStart(2, '0');

  const header = el('div', { className: 'projects-header' }, [
    el('div', {}, [
      el('p', { className: 'section-kicker', textContent: projects.kicker }),
      el('h2', { className: 'section-title', textContent: projects.title })
    ]),
    el('div', { className: 'projects-controls' }, [
      el('span', {
        id: 'projects-counter',
        className: 'projects-counter',
        'aria-live': 'polite',
        textContent: `01 — ${totalPadded}`
      }),
      el('div', { className: 'projects-nav-buttons' }, [
        el(
          'button',
          {
            type: 'button',
            id: 'projects-prev',
            className: 'rail-btn',
            'aria-label': 'Projeto anterior',
            disabled: true
          },
          [createArrowIcon('left')]
        ),
        el(
          'button',
          {
            type: 'button',
            id: 'projects-next',
            className: 'rail-btn',
            'aria-label': 'Próximo projeto'
          },
          [createArrowIcon('right')]
        )
      ])
    ])
  ]);

  const projectCards = projects.items.map((project) => {
    const topChildren = [
      el('span', { className: 'project-card__index', textContent: project.index })
    ];

    if (project.inProgress) {
      topChildren.push(
        el('span', { className: 'project-card__status' }, [
          el('span', { className: 'project-card__status-dot', 'aria-hidden': 'true' }),
          el('span', { textContent: project.statusLabel || 'EM ANDAMENTO' })
        ])
      );
    }

    const tagsList = el(
      'ul',
      { className: 'project-card__tags', role: 'list', 'aria-label': `Tecnologias de ${project.title}` },
      project.tags.map((tag) =>
        el('li', {}, [el('span', { className: 'tag', textContent: tag })])
      )
    );

    const repoLink = el(
      'a',
      {
        className: 'project-card__link',
        href: project.repoUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
        'aria-label': `GitHub — ${project.title}`
      },
      [
        el('span', { textContent: 'GitHub' }),
        el('span', {
          className: 'project-card__link-arrow',
          'aria-hidden': 'true',
          textContent: '↗'
        })
      ]
    );

    return el('article', { className: 'project-card', dataset: { projectId: project.id } }, [
      el('div', { className: 'project-card__top' }, topChildren),
      el('h3', { className: 'project-card__title', textContent: project.title }),
      el('p', { className: 'project-card__desc', textContent: project.description }),
      tagsList,
      el('div', { className: 'project-card__footer' }, [repoLink])
    ]);
  });

  // Fixed automatic placeholder card at the end of the rail
  const placeholderCard = el(
    'article',
    {
      className: 'project-card project-card--placeholder',
      'aria-label': `${projects.placeholder.title} ${projects.placeholder.subtitle}`
    },
    [
      el('span', { className: 'placeholder-plus', 'aria-hidden': 'true', textContent: '+' }),
      el('h3', { className: 'placeholder-title', textContent: projects.placeholder.title }),
      el('p', { className: 'placeholder-subtitle', textContent: projects.placeholder.subtitle })
    ]
  );

  const rail = el(
    'div',
    {
      id: 'projects-rail',
      className: 'projects-rail',
      role: 'region',
      'aria-label': 'Projetos selecionados',
      tabindex: '0'
    },
    [...projectCards, placeholderCard]
  );

  const nextLink = el(
    'a',
    { className: 'section-next-link', href: projects.nextLink.href },
    [
      el('span', { textContent: projects.nextLink.label }),
      el('span', {
        className: 'section-next-link__arrow',
        'aria-hidden': 'true',
        textContent: '→'
      })
    ]
  );

  mount.replaceChildren(header, rail, nextLink);
}

function renderSkillsSection() {
  const mount = document.getElementById('skills-mount');
  if (!mount) return;
  const { skills } = PORTFOLIO_DATA;

  const groups = el(
    'div',
    { className: 'skills-groups' },
    skills.categories.map((category) =>
      el('div', { className: 'skill-group' }, [
        el('h3', { className: 'skill-group__label', textContent: category.label }),
        el(
          'ul',
          { className: 'tag-list', role: 'list' },
          category.items.map((item) =>
            el('li', {}, [el('span', { className: 'tag', textContent: item })])
          )
        )
      ])
    )
  );

  mount.replaceChildren(
    el('p', { className: 'section-kicker', textContent: skills.kicker }),
    el('h2', { className: 'section-title', textContent: skills.title }),
    groups
  );
}

function renderCoursesSection() {
  const mount = document.getElementById('courses-mount');
  if (!mount) return;
  const { courses } = PORTFOLIO_DATA;

  const list = el(
    'ul',
    { className: 'courses-list', role: 'list' },
    courses.items.map((course) => {
      const hasLink = Boolean(course.href);
      const rowChildren = [
        el('div', { className: 'course-info' }, [
          el('h3', { className: 'course-title', textContent: course.title }),
          el('p', { className: 'course-provider', textContent: course.provider })
        ]),
        el('span', { className: 'course-meta' }, [
          el('span', { textContent: course.meta }),
          hasLink
            ? el('span', {
                className: 'course-arrow',
                'aria-hidden': 'true',
                textContent: '↗'
              })
            : null
        ])
      ];

      return el('li', { className: 'course-item' }, [
        hasLink
          ? el(
              'a',
              {
                className: 'course-link',
                href: course.href,
                target: '_blank',
                rel: 'noopener noreferrer'
              },
              rowChildren
            )
          : el('div', { className: 'course-link course-link--static' }, rowChildren)
      ]);
    })
  );

  mount.replaceChildren(
    el('p', { className: 'section-kicker', textContent: courses.kicker }),
    el('h2', { className: 'section-title', textContent: courses.title }),
    list
  );
}

function renderFooter() {
  const mount = document.getElementById('footer-mount');
  if (!mount) return;
  const { profile, footer } = PORTFOLIO_DATA;

  const links = profile.contacts.map((contact) =>
    el('a', {
      className: 'footer-link',
      href: contact.href,
      target: contact.external ? '_blank' : null,
      rel: contact.external ? 'noopener noreferrer' : null,
      textContent: contact.shortLabel
    })
  );

  const backToTop = el(
    'button',
    {
      type: 'button',
      className: 'footer-link',
      dataset: { scrollTop: 'true' },
      'aria-label': 'Voltar ao topo da página'
    },
    [
      el('span', { 'aria-hidden': 'true', textContent: '↑' }),
      el('span', { textContent: footer.backToTopLabel })
    ]
  );

  mount.replaceChildren(
    el('p', { className: 'footer-copy', textContent: footer.copyright }),
    el('nav', { className: 'footer-links', 'aria-label': 'Contato e rodapé' }, [
      ...links,
      backToTop
    ])
  );
}

function syncHeaderBrand() {
  const nameNode = document.getElementById('header-brand-name');
  const tagNode = document.getElementById('header-brand-tag');
  if (nameNode) nameNode.textContent = PORTFOLIO_DATA.profile.brandName;
  if (tagNode) tagNode.textContent = PORTFOLIO_DATA.profile.brandTag;
}

export function renderPortfolio() {
  syncHeaderBrand();
  renderHeroCard();
  renderAboutSection();
  renderEducationSection();
  renderExperienceSection();
  renderProjectsSection();
  renderSkillsSection();
  renderCoursesSection();
  renderFooter();
}

renderPortfolio();
