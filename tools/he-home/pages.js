// The Hebrew pages. Each is built from the live English page (src) with its own strings file.
//   key      file name in dist/ and the snippet's page map
//   src      the English page as saved by the Page Fetch workflow
//   en       the English URL path (for hreflang and the English switch)
//   path     the Hebrew URL path; slug + parentSlug create the WordPress page
//   menu     label in the Hebrew menu (pages without one stay out of it)
module.exports = [
  {
    key: 'home', src: 'pages-live/4760.rendered.html', en: '/', path: '/he/', slug: 'he', parentSlug: null,
    title: 'FOCO בעברית', menu: 'בית', strings: 'strings.js',
    // "Do I need ADHD?" moves to second place in the FAQ, so visitors without a diagnosis see it early
    prepare(html) {
      const m = html.match(/<details><summary>Do I need ADHD\?<\/summary>[\s\S]*?<\/details>/);
      const first = html.match(/<details open><summary>What is task paralysis\?<\/summary>[\s\S]*?<\/details>/);
      if (!m || !first) throw new Error('home: FAQ items not found for reordering');
      return html.replace(m[0], '').replace(first[0], first[0] + m[0]);
    },
  },
  {
    key: 'features', src: 'pages-live/1157.rendered.html', en: '/features/', path: '/he/features/', slug: 'features', parentSlug: 'he',
    title: "הפיצ'רים של FOCO", menu: "פיצ'רים", strings: 'strings-features.js',
  },
];
