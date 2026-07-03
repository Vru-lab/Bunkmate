{
  "brand": {
    "product_name": "Roamly",
    "brand_attributes": [
      "trust-first",
      "student-native",
      "AI-assisted (but calm)",
      "premium marketplace",
      "fast + transparent"
    ],
    "visual_personality": {
      "style_fusion": [
        "Dashboard split layout (dark sidebar + light canvas)",
        "Bento-card marketplace grid",
        "Legal-tech document review patterns (lease analyzer)",
        "Soft glass accents (only on small decorative surfaces)",
        "Swiss-style spacing + hierarchy (lots of whitespace, crisp alignment)"
      ],
      "do_not": [
        "Do not make the whole app dark mode by default (main canvas stays light).",
        "Do not use purple/pink gradients (restricted).",
        "Do not center-align the entire app container.",
        "Do not use transition: all.",
        "Do not use emoji icons; use lucide-react or FontAwesome CDN."
      ]
    }
  },

  "layout_system": {
    "app_shell": {
      "desktop": {
        "grid": "[Sidebar 272px] [Main fluid] [Right panel 360px (optional)]",
        "max_content_width": "1280px for main content sections; allow full-width for hero background only",
        "gutter": "px-4 sm:px-6 lg:px-8",
        "top_padding": "pt-6",
        "section_spacing": "space-y-6 (mobile) / space-y-8 (desktop)"
      },
      "tablet": {
        "sidebar": "collapsible to icons (Sheet/Drawer)",
        "right_panel": "becomes bottom Sheet or collapsible Drawer"
      },
      "mobile": {
        "sidebar": "hidden; open via Sheet from top-left",
        "right_panel": "AI assistant becomes floating button -> Sheet",
        "browse_filters": "Drawer with sticky apply button"
      }
    },

    "page_templates": {
      "home": {
        "structure": [
          "Hero (Boston skyline image + search)",
          "Category tabs row",
          "Top picks grid (cards with AI match badge)",
          "Right AI assistant panel (sticky within viewport)",
          "Roommate match teaser card",
          "Top universities row + logos strip",
          "Lease analyzer teaser",
          "Refer & earn card",
          "Stats footer"
        ]
      },
      "browse": {
        "structure": [
          "Top filter bar (chips + sort)",
          "Left filter sidebar (desktop) / Drawer (mobile)",
          "Listing grid",
          "Map-style sidebar with price pins (desktop only; collapsible)"
        ]
      },
      "listing_detail": {
        "structure": [
          "Photo gallery grid",
          "Stats grid",
          "Content sections (About, Amenities, Community tags, Preferences, Location, Reviews)",
          "Sticky right card: AI Safety Report + Tour CTA + Message host",
          "AI quick prompt chips"
        ]
      },
      "messages": {
        "structure": [
          "Two-pane: thread list (left) + chat window (right)",
          "Mobile: thread list -> chat view with back button"
        ]
      },
      "admin": {
        "structure": [
          "Separate login screen",
          "Admin dashboard with tables + moderation actions",
          "Same brand tokens but more utilitarian density"
        ]
      }
    }
  },

  "typography": {
    "fonts": {
      "headings": {
        "family": "Fraunces",
        "usage": "H1/H2/H3, card titles, hero headline",
        "notes": "Use optical sizing if available; keep tracking slightly tight for premium feel"
      },
      "body": {
        "family": "Manrope",
        "usage": "UI labels, paragraphs, tables, forms",
        "notes": "High legibility at small sizes; pairs well with Fraunces"
      },
      "mono": {
        "family": "IBM Plex Mono",
        "usage": "Lease clause IDs, code-like snippets, wallet transaction hashes"
      },
      "google_fonts_import": {
        "css": "@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500,600,700&family=Manrope:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');"
      }
    },

    "type_scale_tailwind": {
      "h1": "font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.05]",
      "h2": "font-serif text-2xl sm:text-3xl leading-[1.15]",
      "h3": "font-serif text-xl sm:text-2xl leading-[1.2]",
      "subheading": "font-sans text-base md:text-lg text-muted-foreground",
      "body": "font-sans text-sm sm:text-base leading-6",
      "small": "text-xs sm:text-sm text-muted-foreground",
      "label": "text-xs font-medium tracking-wide"
    }
  },

  "color_system": {
    "notes": [
      "Main content area stays white/light gray for readability.",
      "Sidebar is fixed dark purple (#1a1035) per requirement.",
      "Accent purple (#7c3aed) and pink highlight (#ec4899) are used sparingly for emphasis.",
      "Trust/verification uses green; never rely on color alone—pair with icon + label."
    ],

    "tokens_css_variables": {
      "implementation_location": "/app/frontend/src/index.css (override :root tokens)",
      "root": {
        "--background": "220 20% 98%",
        "--foreground": "240 10% 10%",

        "--card": "0 0% 100%",
        "--card-foreground": "240 10% 10%",

        "--popover": "0 0% 100%",
        "--popover-foreground": "240 10% 10%",

        "--primary": "262 83% 58%",
        "--primary-foreground": "0 0% 100%",

        "--secondary": "220 16% 96%",
        "--secondary-foreground": "240 10% 15%",

        "--muted": "220 16% 96%",
        "--muted-foreground": "240 5% 45%",

        "--accent": "262 83% 96%",
        "--accent-foreground": "262 83% 22%",

        "--border": "220 13% 90%",
        "--input": "220 13% 90%",
        "--ring": "262 83% 58%",

        "--destructive": "0 84% 60%",
        "--destructive-foreground": "0 0% 100%",

        "--radius": "0.75rem",

        "--chart-1": "142 71% 45%",
        "--chart-2": "262 83% 58%",
        "--chart-3": "330 81% 60%",
        "--chart-4": "38 92% 50%",
        "--chart-5": "199 89% 48%"
      },
      "custom_brand_vars_add": {
        "--sidebar-bg": "#1a1035",
        "--sidebar-fg": "#f5f3ff",
        "--sidebar-muted": "rgba(245,243,255,0.72)",
        "--sidebar-border": "rgba(255,255,255,0.10)",

        "--brand-purple": "#7c3aed",
        "--brand-pink": "#ec4899",

        "--trust-green": "#22c55e",
        "--trust-green-soft": "rgba(34,197,94,0.12)",

        "--warning-amber": "#f59e0b",
        "--warning-amber-soft": "rgba(245,158,11,0.14)",

        "--danger-red": "#ef4444",
        "--danger-red-soft": "rgba(239,68,68,0.12)",

        "--surface-0": "#ffffff",
        "--surface-1": "#f7f7fb",
        "--surface-2": "#f1f2f7",

        "--shadow-soft": "0 10px 30px rgba(17, 12, 46, 0.08)",
        "--shadow-card": "0 8px 22px rgba(17, 12, 46, 0.10)",
        "--shadow-float": "0 18px 50px rgba(17, 12, 46, 0.14)"
      }
    },

    "semantic_usage": {
      "success": {
        "bg": "var(--trust-green-soft)",
        "fg": "#166534",
        "border": "rgba(34,197,94,0.25)",
        "icon": "lucide:BadgeCheck"
      },
      "warning": {
        "bg": "var(--warning-amber-soft)",
        "fg": "#92400e",
        "border": "rgba(245,158,11,0.25)",
        "icon": "lucide:AlertTriangle"
      },
      "danger": {
        "bg": "var(--danger-red-soft)",
        "fg": "#991b1b",
        "border": "rgba(239,68,68,0.25)",
        "icon": "lucide:ShieldAlert"
      },
      "info": {
        "bg": "rgba(59,130,246,0.10)",
        "fg": "#1e3a8a",
        "border": "rgba(59,130,246,0.22)",
        "icon": "lucide:Info"
      }
    },

    "gradients_and_texture": {
      "rule": "Gradients are decorative only and must not exceed 20% of viewport. No saturated purple/pink gradients.",
      "allowed_hero_overlay": {
        "css": "background: linear-gradient(90deg, rgba(26,16,53,0.78) 0%, rgba(26,16,53,0.35) 45%, rgba(26,16,53,0.78) 100%);",
        "usage": "Hero image overlay only (Boston skyline)."
      },
      "noise_overlay": {
        "css": "background-image: url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"120\" height=\"120\"><filter id=\"n\"><feTurbulence type=\"fractalNoise\" baseFrequency=\"0.9\" numOctaves=\"2\" stitchTiles=\"stitch\"/></filter><rect width=\"120\" height=\"120\" filter=\"url(%23n)\" opacity=\"0.06\"/></svg>');",
        "usage": "Apply to hero overlay or sidebar only (subtle grain)."
      }
    }
  },

  "spacing_radius_shadow": {
    "spacing": {
      "system": "Use Tailwind spacing scale; default section spacing is generous.",
      "recommendations": {
        "card_padding": "p-4 sm:p-5",
        "hero_padding": "py-8 sm:py-10",
        "chip_padding": "px-2.5 py-1",
        "form_section_gap": "space-y-4",
        "grid_gap": "gap-4 sm:gap-5"
      }
    },
    "radius": {
      "global": "--radius: 0.75rem",
      "patterns": {
        "cards": "rounded-xl",
        "buttons": "rounded-lg",
        "chips": "rounded-full",
        "inputs": "rounded-lg",
        "sticky_sidecard": "rounded-2xl"
      }
    },
    "shadows": {
      "card": "shadow-[var(--shadow-card)]",
      "hover": "hover:shadow-[var(--shadow-float)]",
      "sidebar_dividers": "border-white/10",
      "focus": "focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] focus-visible:ring-offset-2"
    }
  },

  "components": {
    "component_path": {
      "shadcn_primary": "/app/frontend/src/components/ui",
      "use_these": {
        "navigation": [
          "sheet.jsx (mobile sidebar)",
          "scroll-area.jsx (sidebar + chat)",
          "tabs.jsx (home categories)",
          "breadcrumb.jsx (detail pages)"
        ],
        "inputs": [
          "input.jsx",
          "select.jsx",
          "slider.jsx (price range)",
          "checkbox.jsx",
          "radio-group.jsx",
          "switch.jsx",
          "textarea.jsx"
        ],
        "content": [
          "card.jsx",
          "badge.jsx",
          "avatar.jsx",
          "separator.jsx",
          "skeleton.jsx",
          "table.jsx",
          "tooltip.jsx",
          "popover.jsx",
          "dialog.jsx",
          "drawer.jsx",
          "calendar.jsx",
          "carousel.jsx (listing gallery)",
          "pagination.jsx"
        ],
        "feedback": [
          "sonner.jsx (toasts)",
          "alert.jsx",
          "alert-dialog.jsx",
          "progress.jsx"
        ]
      }
    },

    "global_app_shell": {
      "sidebar": {
        "bg": "bg-[var(--sidebar-bg)]",
        "text": "text-[var(--sidebar-fg)]",
        "item": {
          "base": "group flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white/80",
          "hover": "hover:bg-white/8 hover:text-white",
          "active": "bg-white/10 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.10)]",
          "icon": "text-white/70 group-hover:text-white",
          "badge": "ml-auto"
        },
        "section_label": "px-3 pt-5 pb-2 text-xs font-semibold tracking-wide text-white/50",
        "bottom_cta": {
          "container": "mt-auto p-3",
          "card": "rounded-xl border border-white/10 bg-white/5 p-3",
          "cta_button": "w-full bg-white text-[var(--sidebar-bg)] hover:bg-white/90"
        },
        "badges": {
          "new": "bg-[rgba(236,72,153,0.18)] text-[#fbcfe8] border border-[rgba(236,72,153,0.25)]",
          "beta": "bg-white/10 text-white/80 border border-white/15",
          "unread": "bg-[#ec4899] text-white"
        }
      },

      "topbar": {
        "pattern": "Optional sticky topbar inside main content for search + profile",
        "classes": "sticky top-0 z-20 bg-[hsl(var(--background))]/80 backdrop-blur border-b"
      },

      "right_ai_panel": {
        "container": "hidden xl:flex xl:w-[360px] xl:flex-col xl:border-l bg-[hsl(var(--background))]",
        "header": "px-4 py-3 border-b",
        "body": "flex-1 px-4 py-4",
        "scroll": "h-[calc(100vh-56px)]",
        "mobile": "Use Sheet/Drawer triggered by floating button bottom-right"
      }
    },

    "cards_and_badges": {
      "listing_card": {
        "base": "group rounded-xl border bg-white shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-card)] transition-shadow",
        "image": "aspect-[16/11] overflow-hidden rounded-t-xl bg-[hsl(var(--muted))]",
        "image_hover": "group-hover:scale-[1.02] transition-transform duration-300",
        "content": "p-4",
        "title": "font-serif text-lg leading-tight",
        "meta": "mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground",
        "price": "mt-3 flex items-baseline justify-between",
        "cta_row": "mt-4 flex items-center gap-2"
      },
      "ai_match_badge": {
        "requirement": "Green circle badge with % shown on every listing card",
        "classes": "inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--trust-green-soft)] text-[#166534] ring-1 ring-[rgba(34,197,94,0.25)] text-xs font-semibold",
        "placement": "Top-right overlay on listing image"
      },
      "verified_badge": {
        "classes": "inline-flex items-center gap-1 rounded-full bg-[var(--trust-green-soft)] px-2.5 py-1 text-xs font-medium text-[#166534] ring-1 ring-[rgba(34,197,94,0.25)]",
        "icon": "lucide:BadgeCheck"
      },
      "community_tag_amber": {
        "classes": "inline-flex items-center rounded-full bg-[var(--warning-amber-soft)] px-2.5 py-1 text-xs font-medium text-[#92400e] ring-1 ring-[rgba(245,158,11,0.25)]",
        "usage": "Community tags on listing detail + browse filters"
      }
    },

    "ai_assistant_chat": {
      "chat_container": "rounded-2xl border bg-white shadow-[var(--shadow-soft)]",
      "bubble_ai": "max-w-[85%] rounded-2xl rounded-tl-md bg-[hsl(var(--secondary))] px-3 py-2 text-sm text-[hsl(var(--foreground))]",
      "bubble_user": "max-w-[85%] rounded-2xl rounded-tr-md bg-[hsl(var(--primary))] px-3 py-2 text-sm text-[hsl(var(--primary-foreground))]",
      "quick_chips": "flex flex-wrap gap-2",
      "chip": "rounded-full border bg-white px-3 py-1 text-xs hover:bg-[hsl(var(--secondary))] transition-colors",
      "composer": "mt-3 flex items-center gap-2 border-t p-3",
      "composer_input": "flex-1",
      "composer_button": "rounded-lg"
    },

    "lease_analyzer": {
      "upload_zone": {
        "classes": "rounded-2xl border-2 border-dashed bg-white p-6 hover:bg-[hsl(var(--secondary))] transition-colors",
        "states": {
          "idle": "border-[hsl(var(--border))]",
          "drag_over": "border-[hsl(var(--ring))] bg-[hsl(var(--accent))]",
          "processing": "opacity-70"
        }
      },
      "clause_highlighting": {
        "pattern": "Split view: document viewer left, insights right",
        "highlight_colors": {
          "risk": "bg-[var(--danger-red-soft)] ring-1 ring-[rgba(239,68,68,0.25)]",
          "warning": "bg-[var(--warning-amber-soft)] ring-1 ring-[rgba(245,158,11,0.25)]",
          "ok": "bg-[var(--trust-green-soft)] ring-1 ring-[rgba(34,197,94,0.25)]"
        },
        "interaction": "Click highlight -> opens Popover with explanation + suggested rewrite + 'Ask AI' button"
      },
      "market_comparison_chart": {
        "library": "recharts",
        "style": "Use muted gridlines, primary purple for 'Your lease', teal/blue for 'Market avg'",
        "empty_state": "Show Skeleton + 'Upload a lease to see comparisons'"
      }
    },

    "roommate_match": {
      "match_card": {
        "classes": "rounded-2xl border bg-white p-5 shadow-[var(--shadow-soft)]",
        "compat_badge": "rounded-full bg-[var(--trust-green-soft)] px-2.5 py-1 text-xs font-semibold text-[#166534] ring-1 ring-[rgba(34,197,94,0.25)]"
      },
      "radar_chart": {
        "library": "recharts (RadarChart)",
        "styling": {
          "grid": "stroke: hsl(var(--border)); strokeDasharray: '3 3'",
          "area": "fill: rgba(124,58,237,0.18)",
          "stroke": "stroke: #7c3aed",
          "dots": "fill: #7c3aed; stroke: white; strokeWidth: 2"
        },
        "dimensions": [
          "Cleanliness",
          "Schedule",
          "Budget",
          "Social",
          "Noise"
        ]
      }
    },

    "browse_map_sidebar": {
      "pattern": "Right sidebar with faux-map + price pins",
      "pin": {
        "classes": "rounded-full bg-white px-2 py-1 text-xs font-semibold shadow-[var(--shadow-soft)] ring-1 ring-[hsl(var(--border))]",
        "active": "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"
      }
    },

    "admin_tables": {
      "table": {
        "use": "table.jsx",
        "row_hover": "hover:bg-[hsl(var(--secondary))]",
        "actions": "Use Button variants: ghost/destructive; confirm with AlertDialog"
      },
      "status_pills": {
        "approved": "bg-[var(--trust-green-soft)] text-[#166534]",
        "flagged": "bg-[var(--warning-amber-soft)] text-[#92400e]",
        "removed": "bg-[var(--danger-red-soft)] text-[#991b1b]"
      }
    }
  },

  "motion_microinteractions": {
    "principles": [
      "Motion should communicate trust: subtle, quick, never bouncy.",
      "Use entrance animations for cards on first load (staggered).",
      "Use hover elevation + slight image zoom on listing cards.",
      "Respect prefers-reduced-motion."
    ],
    "recommended_library": {
      "name": "framer-motion",
      "install": "npm i framer-motion",
      "usage": "Use for card grid stagger, sidebar badge pulse (NEW), and AI panel slide-in on mobile"
    },
    "motion_specs": {
      "card_hover": {
        "css": "transition-shadow duration-200 ease-out; image uses transition-transform duration-300",
        "transform": "Avoid translating whole card too much; max translateY(-2px) if used"
      },
      "badge_pulse": {
        "use": "NEW badge only",
        "css": "animate-[pulse_2.2s_ease-in-out_infinite]"
      },
      "sheet_drawer": {
        "use": "Sidebar + AI assistant on mobile",
        "duration": "200-260ms"
      }
    }
  },

  "accessibility": {
    "requirements": [
      "WCAG AA contrast for text on light canvas and sidebar.",
      "Focus states must be visible (ring + offset).",
      "Do not rely on color alone for fraud flags: include icon + label + tooltip.",
      "Keyboard navigation: sidebar items, tabs, filters, chat composer.",
      "Use aria-labels for icon-only buttons."
    ],
    "reduced_motion": {
      "pattern": "Wrap framer-motion animations with prefers-reduced-motion checks; keep CSS animations minimal."
    }
  },

  "states_patterns": {
    "loading": {
      "use": "skeleton.jsx",
      "patterns": [
        "Listing grid: 6 skeleton cards",
        "Chat: skeleton bubbles",
        "Lease analyzer: skeleton doc viewer + insights"
      ]
    },
    "empty": {
      "pattern": "Card with icon + short copy + primary CTA",
      "examples": [
        "Saved: 'No saved listings yet' + Browse button",
        "Messages: 'No messages' + Browse listings",
        "Tours: 'No tours scheduled' + Request a tour"
      ]
    },
    "error": {
      "use": "alert.jsx + sonner",
      "pattern": "Inline Alert for page-level errors; toast for transient failures"
    }
  },

  "images": {
    "image_urls": [
      {
        "category": "hero",
        "description": "Boston skyline hero background (use overlay for readability)",
        "url": "https://images.unsplash.com/photo-1611694440948-53527235dcd2?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85"
      },
      {
        "category": "hero",
        "description": "Alternate Boston skyline hero background",
        "url": "https://images.unsplash.com/photo-1540888513280-fac1aa56c69f?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85"
      },
      {
        "category": "hero",
        "description": "Alternate Boston skyline hero background (clean skyline)",
        "url": "https://images.unsplash.com/photo-1589401901631-356b7ae2f5d1?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85"
      },
      {
        "category": "listing-placeholder",
        "description": "Bright modern apartment interior placeholder (use for cards when no photos)",
        "url": "https://images.unsplash.com/photo-1774716925888-190de2471de2?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85"
      },
      {
        "category": "listing-placeholder",
        "description": "Bright loft interior placeholder",
        "url": "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85"
      }
    ],
    "treatment": {
      "hero": "Use object-cover, add dark overlay gradient (allowed_hero_overlay) + subtle noise.",
      "listing_photos": "Always 16:11 crop in grids; use AspectRatio component; add rounded corners.",
      "gallery": "Detail page uses 2-column mosaic on mobile, 3-4 columns on desktop; first image larger."
    }
  },

  "data_testid_conventions": {
    "rule": "All interactive and key informational elements MUST include data-testid in kebab-case.",
    "examples": [
      "data-testid=\"sidebar-nav-home\"",
      "data-testid=\"sidebar-nav-roommate-match\"",
      "data-testid=\"home-hero-search-input\"",
      "data-testid=\"home-hero-search-submit\"",
      "data-testid=\"listing-card-<id>\"",
      "data-testid=\"listing-card-ai-match-badge-<id>\"",
      "data-testid=\"browse-filter-price-slider\"",
      "data-testid=\"listing-detail-tour-request-button\"",
      "data-testid=\"ai-assistant-composer-input\"",
      "data-testid=\"ai-assistant-send-button\"",
      "data-testid=\"admin-scam-shield-approve-button-<id>\""
    ]
  },

  "instructions_to_main_agent": {
    "priority_overrides": [
      "Replace default shadcn :root tokens in /app/frontend/src/index.css with the tokens above.",
      "Set body font to Manrope and headings to Fraunces (via CSS variables or Tailwind base styles).",
      "Implement the app shell with persistent sidebar + optional right AI panel; mobile uses Sheet/Drawer.",
      "Ensure listing cards always show AI Match Score green circle badge with %.",
      "Use amber pills for community tags; green verified badges for trust.",
      "Use Recharts RadarChart for roommate match and Recharts Line/Bar for lease market comparison.",
      "Use sonner for toasts; do not use native HTML dropdown/calendar/toast components.",
      "Add data-testid to all interactive and key informational elements."
    ],
    "js_files_note": "Project uses .js/.jsx shadcn components; keep new components in .jsx and avoid .tsx patterns.",
    "suggested_new_components": [
      "src/components/app/Sidebar.jsx",
      "src/components/app/AIAssistantPanel.jsx",
      "src/components/listings/ListingCard.jsx",
      "src/components/listings/MatchScoreBadge.jsx",
      "src/components/lease/ClauseHighlight.jsx",
      "src/components/roommates/RadarCompatibilityChart.jsx"
    ]
  },

  "references": {
    "inspiration_links": [
      "https://dribbble.com/search/dark-and-light-dashboard",
      "https://dribbble.com/search/sidebar-layout-dark",
      "https://dribbble.com/tags/radar-chart?page=2",
      "https://www.behance.net/gallery/215971305/Tenancy-Property-SaaS-UX-UI-Dashboard-Design"
    ]
  },

  "general_ui_ux_design_guidelines_appendix": "<General UI UX Design Guidelines>  \n    - You must **not** apply universal transition. Eg: `transition: all`. This results in breaking transforms. Always add transitions for specific interactive elements like button, input excluding transforms\n    - You must **not** center align the app container, ie do not add `.App { text-align: center; }` in the css file. This disrupts the human natural reading flow of text\n   - NEVER: use AI assistant Emoji characters like`🤖🧠💭💡🔮🎯📚🎭🎬🎪🎉🎊🎁🎀🎂🍰🎈🎨🎰💰💵💳🏦💎🪙💸🤑📊📈📉💹🔢🏆🥇 etc for icons. Always use **FontAwesome cdn** or **lucid-react** library already installed in the package.json\n\n **GRADIENT RESTRICTION RULE**\nNEVER use dark/saturated gradient combos (e.g., purple/pink) on any UI element.  Prohibited gradients: blue-500 to purple 600, purple 500 to pink-500, green-500 to blue-500, red to pink etc\nNEVER use dark gradients for logo, testimonial, footer etc\nNEVER let gradients cover more than 20% of the viewport.\nNEVER apply gradients to text-heavy content or reading areas.\nNEVER use gradients on small UI elements (<100px width).\nNEVER stack multiple gradient layers in the same viewport.\n\n**ENFORCEMENT RULE:**\n    • Id gradient area exceeds 20% of viewport OR affects readability, **THEN** use solid colors\n\n**How and where to use:**\n   • Section backgrounds (not content backgrounds)\n   • Hero section header content. Eg: dark to light to dark color\n   • Decorative overlays and accent elements only\n   • Hero section with 2-3 mild color\n   • Gradients creation can be done for any angle say horizontal, vertical or diagonal\n\n- For AI chat, voice application, **do not use purple color. Use color like light green, ocean blue, peach orange etc**\n\n</Font Guidelines>\n\n- Every interaction needs micro-animations - hover states, transitions, parallax effects, and entrance animations. Static = dead. \n   \n- Use 2-3x more spacing than feels comfortable. Cramped designs look cheap.\n\n- Subtle grain textures, noise overlays, custom cursors, selection states, and loading animations: separates good from extraordinary.\n   \n- Before generating UI, infer the visual style from the problem statement (palette, contrast, mood, motion) and immediately instantiate it by setting global design tokens (primary, secondary/accent, background, foreground, ring, state colors), rather than relying on any library defaults. Don't make the background dark as a default step, always understand problem first and define colors accordingly\n    Eg: - if it implies playful/energetic, choose a colorful scheme\n           - if it implies monochrome/minimal, choose a black–white/neutral scheme\n\n**Component Reuse:**\n\t- Prioritize using pre-existing components from src/components/ui when applicable\n\t- Create new components that match the style and conventions of existing components when needed\n\t- Examine existing components to understand the project's component patterns before creating new ones\n\n**IMPORTANT**: Do not use HTML based component like dropdown, calendar, toast etc. You **MUST** always use `/app/frontend/src/components/ui/ ` only as a primary components as these are modern and stylish component\n\n**Best Practices:**\n\t- Use Shadcn/UI as the primary component library for consistency and accessibility\n\t- Import path: ./components/[component-name]\n\n**Export Conventions:**\n\t- Components MUST use named exports (export const ComponentName = ...)\n\t- Pages MUST use default exports (export default function PageName() {...})\n\n**Toasts:**\n  - Use `sonner` for toasts\"\n  - Sonner component are located in `/app/src/components/ui/sonner.tsx`\n\nUse 2–4 color gradients, subtle textures/noise overlays, or CSS-based noise to avoid flat visuals.\n</General UI UX Design Guidelines>"
}
