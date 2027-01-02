/* What the home page shows until the Console changes it. Shared by home.html and admin.html. */
const HOME = {
  icons: {
    "snowflake": "<svg viewBox=\"0 0 28 28\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M14 14V1.500M14 5.500l-3-2.500M14 5.500l3-2.500M14 9.500l-3.500-2.500M14 9.500l3.500-2.500\"/><path d=\"M14 14V1.500M14 5.500l-3-2.500M14 5.500l3-2.500M14 9.500l-3.500-2.500M14 9.500l3.500-2.500\" transform=\"rotate(60 14 14)\"/><path d=\"M14 14V1.500M14 5.500l-3-2.500M14 5.500l3-2.500M14 9.500l-3.500-2.500M14 9.500l3.500-2.500\" transform=\"rotate(120 14 14)\"/><path d=\"M14 14V1.500M14 5.500l-3-2.500M14 5.500l3-2.500M14 9.500l-3.500-2.500M14 9.500l3.500-2.500\" transform=\"rotate(180 14 14)\"/><path d=\"M14 14V1.500M14 5.500l-3-2.500M14 5.500l3-2.500M14 9.500l-3.500-2.500M14 9.500l3.500-2.500\" transform=\"rotate(240 14 14)\"/><path d=\"M14 14V1.500M14 5.500l-3-2.500M14 5.500l3-2.500M14 9.500l-3.500-2.500M14 9.500l3.500-2.500\" transform=\"rotate(300 14 14)\"/></svg>",
    "star": "<svg viewBox=\"0 0 50 30\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"m35 1 3.500 9.500 10.500-.5-8.500 6.500 4 10.500-9.500-6-8.500 6.500 2.500-10.500-8.500-6 10.500-.5z\"/><path d=\"m3 15 15-4M1 22l15-4M9 28l10-3\" stroke=\"currentColor\" stroke-width=\"2.600\" stroke-linecap=\"round\"/></svg>",
    "hundred": "<svg class=\"hundred\" viewBox=\"0 0 70 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"7\" aria-hidden=\"true\"><path d=\"M4 0v24\"/><rect x=\"15.500\" y=\"3.500\" width=\"20\" height=\"17\" rx=\"8.500\"/><rect x=\"46.500\" y=\"3.500\" width=\"20\" height=\"17\" rx=\"8.500\"/></svg>",
    "plane": "<svg viewBox=\"0 0 28 28\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M27 14c0-1.300-1.700-2-3.500-2h-6L10.500 1.500H7.800L11 12H5.500L3 8.800H1L2.300 14 1 19.200h2L5.500 16H11L7.800 26.500h2.700L17.500 16h6c1.800 0 3.500-.7 3.500-2z\"/></svg>",
    "hours": "<svg viewBox=\"0 0 32 30\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M20 12s-6.500-4-6.500-7.600C13.500 2.300 15 1 16.700 1c1.400 0 2.600.8 3.300 2 .7-1.200 1.900-2 3.300-2C25 1 26.500 2.300 26.500 4.400 26.500 8 20 12 20 12z\"/><path d=\"M1 17h4.500v11H1zM7.500 18c3-2 6-2 8.500 0h5c2 0 2 3 0 3h-5v1h6l6-4c2-1 3.500 1 2 2.500L23 27c-1 .7-2 1-3 1H7.500z\"/></svg>",
    "calendar": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.200\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 2v5M16 2v5\"/></svg>",
    "people": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.200\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"9\" cy=\"8\" r=\"4\"/><path d=\"M1.500 21c0-5 3.500-7 7.500-7s7.500 2 7.500 7M16 4a4 4 0 0 1 0 8M19 14.500c2.500 1 3.500 3.500 3.500 6.500\"/></svg>",
    "book": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.200\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 6c-2-2-5-3-10-3v16c5 0 8 1 10 3 2-2 5-3 10-3V3c-5 0-8 1-10 3zM12 6v16\"/></svg>",
    "globe": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.200\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M2 12h20M12 2c6 6 6 14 0 20M12 2c-6 6-6 14 0 20\"/></svg>",
    "news": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.200\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 10v4h4l9 5V5l-9 5zM20 9v6M8 14l1.500 6\"/></svg>"
},
  iconNames: {"snowflake": "Snowflake", "star": "Shooting Star", "hundred": "100", "plane": "Plane", "hours": "Helping Hand", "calendar": "Calendar", "people": "People", "book": "Book", "globe": "Globe", "news": "Megaphone"},
  quick: [
    {
        "id": "q1",
        "label": "Fantasy Flights",
        "icon": "snowflake",
        "link": ""
    },
    {
        "id": "q2",
        "label": "Starlink Tracker",
        "icon": "star",
        "link": ""
    },
    {
        "id": "q3",
        "label": "Years Of United",
        "icon": "hundred",
        "link": ""
    },
    {
        "id": "q4",
        "label": "Our Next Phase Of Growth",
        "icon": "plane",
        "link": ""
    },
    {
        "id": "q5",
        "label": "Log Your Hours Online",
        "icon": "hours",
        "link": ""
    }
],
  text: { personal:"Personal Snapshot", personalTip:"Your own shifts and hours. Only you and the management team can see these.", shifts:"Shifts Completed", hours:"Hours Completed", ops:"Operational Snapshot", allNews:"View All United News" },
  ops: { onTime:"On-Time Percentage", delay:"Delay Percentage", route:"Most Used Route", aircraft:"Most Used Aircraft", flights:"Flights Completed" },
  /* saved value if there is one, otherwise the default */
  t(content, k){ return (content.home && content.home.text && content.home.text[k]) || this.text[k]; },
  quickOf(content){ return (content.home && content.home.quick) || this.quick; },
  label(content, k){ const s = content.ops && content.ops.stats && content.ops.stats[k]; return (s && s.label) || this.ops[k]; },
  /* only https links and this site's own pages are allowed */
  link(u){ return /^(https:\/\/\S+|[\w-]+\.html([?#]\S*)?)$/.test(u || "") ? u : ""; },
};
