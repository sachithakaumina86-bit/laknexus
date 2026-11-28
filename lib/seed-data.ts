import type {
  BlogPost,
  CmsPageDocument,
  CmsPageId,
  FaqItem,
  MediaAsset,
  PortfolioProject,
  ProprietaryProduct,
  ServiceOffering,
  SiteSettings,
} from './types';

export const STITCH_IMAGES = {
  brandLogo:
    'https://lh3.googleusercontent.com/aida/ALJJyrDp8k0DznxZ5gXpK-l4N-cAuRy8tw4W1churhiUSFQdnmDIvAn0x8BogkLDadbAAyuOqCn6579ZV5m-VyqMLR1uxrdvwFtpEZGHD-6K8i4yDps_H920PW2iFSN7eS899qsuAGGkssrJZLkh7jA-5ykZW6rC_Axh1Qvao744Ivd7nhCTaKMRhVyuj3v3bEYzOQKcqDuAkLipCU46YJL5iJMlnbcfe-AEgg4jq5EgVJcb',
  adminLogo:
    'https://lh3.googleusercontent.com/aida/ALJJyrCQ-7jQbOkyOoj6CURlVItMfRveSWmg01171RTBBJBl3XFsLXVJa5y2TBRT5kCrXI1QboysAKv0VcSF3_nDEbWJIWdryyqvK4Fcu6uVsmIwTbRkE0EyJ9psL3Y5kaM5X8fOUXOt5l3h7FPxBIzqwf2NeR3FGLngxo42yffQz7XP_5jAfvQzW28-KsSh2SgZpeKqWwysoWXIk_W4ikPI5LbVOHDqQFsOo04GyN55vdc',
  homeEngineeringHub:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBnW63yUvL0aDSlbzNKgaS_rOWS6SKOdF2TFlSVnn3VLG5p3-GPox8HfMX2FHLVCBwX5WstlV0QjsLHOHVYGsXaYALW1FF-wZmidh_DUv8OOFOk2piIFCNC5ryqa8emHMFxRxrLTdOSkYrlYgs4Bklsk3lBez2oJgmYk2ep1XddI8K9LNqesTzwWr68PfbcVuMZQvvcwLMrcuWmPPDsw8za1uefiudRHJOMnFOQ2jY',
  homeAuraOps:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBeRLhuzo-1AI3kfsG7Y2OoENXobd7CJ9p8FVE78i570fiQ9KH62dCcL-W6Zct6Ixr5pNFys1Q9uMBlUPhila2QP1GtobVuc2QoD2Ydz3ckgj6EodegU7u2tePL0wV3i21IZEEGpw4Smoy9y3PjV1EOEymLbY1xllYE3WrzIUKubjWfQbxaCD0Zn70TYEi9z0HLTrNxEVy8haNaZ5-M2Q_LViTrABDRgSvW1zd2_nI',
  homePulseTrack:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDjo0EdZkkzvFnxrJhMmrLVf_YWiljVUL9pAZgy0ODxSYlzdYtbdSrm-0FYOmaRXWmlNPHovUmsNKJUiGFHtmM-3xVY7Ee50hS-fJAvGapu6GUqYJCFgzfv8X6_Apf_fCoeu8BrL1E6LqbGHc9eBK-FCFMa4lrtAQIOzQPV4Jkv9vvbofjP18JIIlqqRZFgtB1x4IyjYBlZ3dXScbctmRcBaz3AcOJG2fzK4eNed8g',
  homeCognitiveDoc:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCaXz82nJHf1tfZca1OP_Bh8UNzL6Bp_wXmhszK2I-LSGPwcDLUe7a3FL_lO6VlhlYThPY_4rhxTyPCakBgaOAR_V5gv3t0T9Jnyub7yEh5xpeEy4pdOFmrJwyuYSdueiSPl347Ap7dVgBoURMr00McAKLRAMxqAS5zOR0o_EEXvHN39dsm-XXx0yXV6lnrtNF05nDpd0xrkVUS2IW59ak26xrUEUKqgOQd6u-XH6E',
  aboutCore:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDEXjBBZFnBwPSymNX49jLVfw-X2K4BIG5DQYNyHqnFEoKqypywdf7rM_LS0GAmAdr5CzA94MDQ8bya6ynmQdbQIWlXncixrWBpA2UjtzvYwoYbtUZmldxaKZ9qq_FzSp0wZc5UBs7AWTzAql3PTRXOB9A_v8zqt5HMmnjCuwMWqKKhZrwhM5dOifSxM4Qtea9b4kNbTAL55EVJ4tvjDwhuZR-uaS-iKFVimgDb8Bg',
  serviceWeb:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAwevxKy9-kc91IpkOBeIWzadpj9zhNRemwadvMgm6ynh3QgGgzDQF3q9sn6U8PfD8kxSFv3b3w-TwOBtOl_c05KFz1W-cJZEbLYdWhm58UrDvrh3OaWgX3O5JzG4745V_bnjsByPhoy34ZUGqsWD0ALEbXm2SRW8pp3FsFk1PFsoWTCOxfszC4_18TNM_eRCa1MSDH1wNGJI6P4GLEchFXWDAzHdtv2j12Xj_2xZ4',
  serviceEnterprise:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCQaxYkqIBqrpNVaFjmLqGO2uCX5V0vOERqD6XnUtmMIEr32jWjJG-Q6y67NsjxYRYQGbjj2_e4V56bOMQbe7BqqxeQh74q-LPZOM29mdnK-p3VoyR7lr7tZ6DxOvK4wdZEvDzNUEQ7caPsRVeqhA4g3OgR5aTUgoQVEIc9RCAMGTXR0k4NRLNFju3U5CHApKkKGPq0fIVsIuP0HwSkQuNpow-_G_2Y71hnpISuc0c',
  serviceMobile:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDXvgSo9arqOn58rrNbiXhVyhgXobeHJm2_EkhE5YOzqKbZzJ9EtAZ_IAqQrJ_JwcPJZbNAAaD05WCzqtMpYbr4wb1HQVsbcrkkffWnvUt0APZElxH8q44P1fIakU3_ChqvRORIh4beawu5FMgspx5AwhjlDTMXjOP7B0x2tMR8zVYQfgv73zv-938Lr1cxmAaj_1b28sSvRxHhe44cSwcYzWONfF68FR5gjt3dRxM',
  serviceAi:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAEJqGEIYTJ5_A3ND9imkuqf1q45mV55UIFrndoY9eZw4dIeVM613WAfEcRNiuQDETfFeN7QNgkCm7G8KgequyJo1saAFttKaMGAbGNhXpQ5wN2QPekrPOEKMJRsdN0j38YGxjts8PN3rJZSjCK5DUEDOyYHe2AnYGU5elcn6REzq7xUx3lFUB6ByPM85ijHANZrRLxntge_5V84zt4oWTJXbtrn7zcFLvSd6q8e4o',
  projNovaCommerce:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBav0lGJNah5pT-a1aNOXp19R7SHGupWI5UM1YppxlBVqxEjWO83Zd5w8xYI8Oc9ONn7h1GB2Tla_NcUVDaLJgsAEU6UudqvMOjAfrl8fq-biAUgp-_uW1CL9ZAVYv8DlW0efaFRKoJ0GtmY_KUgMrjhRCeXzClkG4v--7n4xeodZEFkywyH8Y3QQ2sVMfOu2IH5zUIDvAcu2BNzFZlvlfI_vmuLflGOZU-Hss7gAc',
  projAeroFleet:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuB4iJYZZTXf4llHopN2NkCwzTjAi8_CvHcG3a4xIBZ47D2BTkxcSVwYqv2bLYp4B1Y6J4KWMdOttMNRlBw0aPPiCEAp72zyDnpHw8G4KB2JT5d-5zhxentFDjypsZMf8uK_ZwuUY1fTn01u712IoTXbT8w_smLnWfOOEnraz_Z5kG8GbgRd80hK69DcI3J-ezZcGYN1MkWhqDtJTiKgGO_kmhrwwTMInEFcWnz3hW4',
  projApexCrm:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDz9HyPOm9wazfBgZjHKerZTPoF5B5gLq3SK7zSaHuv5w5iRDQQsX3Y4eFDkLROEz2R6K2wP5yl-XqJioC3nK31bCOClwEYYmgYKwhZr1Ra0ODnpZMYVfys1Likn838LkuhReb07TUpCXqDAOw3I46elvWVpmBVvqgSkwMHPM1fOFbzm4Y-xUPRdFEJhFqFxcLNvOFprUoUhVhz2XcvgdtuW8rvQz-HNuDbcODf8lM',
  projPulseHealth:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCUoRal_i3dDp2o34bDzrl_KURtd0L0SQZ1kwKrQlFCTuixqLjsYdZvtvuzZyCj0dva99LTPdmd92jEFf70iRV65EYd0witHIXOfWMmjVybtQYLfGQJhZT5a8tBrmMagAEX94Dv48EtSKlDqcU7dvhLYpsUScuXavSz9AEFgN5b5HPqO9Jycj0CEOy6yV3suFNZJyhRGR-lCNiqrZVatcWCnmZ68poVCbidFtAcKXQ',
  projFinEdge:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuA-atyeebeBNq7jekJaBiWtEF9RUCcAGZAKfNPlUFTIgKls_XJ6zXmvhSkElKFjY0Iwx8ZYfya05qD8opTmQrE5-SRrMaJ3slw5iOwNjgUM4kgloAyRRicYMCj2yFpQvDpbFv0sTqIMHttcsAEI-Sk8ixODWU7DpDUDs6DjDvXtZPKBMmbKsp9aGWQtmNB1JCankLKmuAWH-dAJuSxtCxj2lfEwA_GMy85bkqxSVrg',
  projSynapseAi:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAqqgDrBIwdFkFwX7fEhldPdZaXGY4caSswVGcM94ES6buoMmChdWG_LMpbetndOcGsc1ddG1nWCkRHPyXTu6adG-WoeY5FUOC5fc3eBRG_j4MyK-eCnKe9sbnpN9-qen-cus2SSXsNTzf2eX6_DHZuetywFN8c4f-mGYYHayu8d1uJGwg01x3NB-KNuc1XyntLP3m-9LunrROqCju1Ry19XVxyFlme7LyZTpE71tg',
  pageBuilderMeshPreview:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAK-YwrZVxEya9VaecC0sVUy8cUT8RuIwr22BBMPPUBaAi-IeJmzEcN1EJbltZH-DyvWTpxCY_bOjcuklVhzIxj0b8RQEaFL_uMxJgCmXrNrrqAIxQf-WRi9cam8PjFpRODDRZCf01ddd7RnBDgIuIY3Dr2sIbsy1vj0rbqg2Cmmhp2uODDvvMIUhoQsG5cM_3y1tyc6sWZS5Bdz9le793f4sjjZgft3HZxvXjR2NQ',
  deliverable1:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAaRRmqlvUUxNJmsymse2WH7hcZdp3L5aW1_9s3aCdBbkptQMFhgXvVXq-9nfOyFjeot2SLWdK-CVICSYaOrjZzlObI2yFziKGXGf3_8JlB3qAzQGEST-o6C-SrEt-G1ptaCOc6Fd0meniyG00J77E7nvkOS5vkwTz4MvINi1nJzOBW_43hyTRrcv7pNpq437K9ZtenATTm5-3VIRwKTcjHdxxOCix4rFiRW2_qANo',
  deliverable2:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAXanHbmBQUTF_S8_T0HJ4_PrYtKX_e609NzNIgI1Kf9z4zWKnDJDH9Wqi92Q0Ws3TIBK2hi2fQnQMxStCtUqhNGgKzw9XTn8WvDzEy3ZPYrPkbdi_KJ7h56tozZfXj3HVCHK6Dqgvq2nksyEcpdOtEW_q7PaLcs0cPgLizW1_ogYWVdC5NCujPznXm9GEZYF66hOwZePNwtIqrm47_r6krhXC1MOBi1R9BZvxjeCc',
  deliverable3:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBxWoHD8mUOphHYxZB-STiRYL_lh8vckaRzP31-E3LCGVVYpThT6uPBMBnubtdAwUBYBtCT035exdL0g_DkWq8BMUwZxkFE--gis3Dq6gXfij46rGYFyE-LOJhWYuiQ4FP_mqMsDwq3grAXBr4osNtXzYzosKWFQRfmioZL9bY5xLgrD41sLVaRKbVWgwDATzVKdT-A9imiK4rf_guImzkkBOANWeQnDyQx-SHacKE',
};

const CORRUPTED_STITCH_URLS: Record<string, string> = {
  [`${STITCH_IMAGES.homeAuraOps}4`]: STITCH_IMAGES.homeAuraOps,
  [`${STITCH_IMAGES.homePulseTrack}5`]: STITCH_IMAGES.homePulseTrack,
  [`${STITCH_IMAGES.serviceWeb}3`]: STITCH_IMAGES.serviceWeb,
  [`${STITCH_IMAGES.serviceEnterprise}4`]: STITCH_IMAGES.serviceEnterprise,
  [`${STITCH_IMAGES.serviceMobile}5`]: STITCH_IMAGES.serviceMobile,
  [`${STITCH_IMAGES.projNovaCommerce}3`]: STITCH_IMAGES.projNovaCommerce,
  [`${STITCH_IMAGES.projAeroFleet}4`]: STITCH_IMAGES.projAeroFleet,
  [`${STITCH_IMAGES.projApexCrm}5`]: STITCH_IMAGES.projApexCrm,
  [`${STITCH_IMAGES.projPulseHealth}6`]: STITCH_IMAGES.projPulseHealth,
  [`${STITCH_IMAGES.projFinEdge}7`]: STITCH_IMAGES.projFinEdge,
};

export function normalizeStitchUrl(url: string): string {
  return CORRUPTED_STITCH_URLS[url] ?? url;
}

export const PRIMARY_CURRENCY = 'LKR' as const;
export const OFFICIAL_EMAIL = 'laknexus@gmail.com';
export const OFFICIAL_CONSULTATION_HOURS = '24 Hours a Day • Mon – Sun';
export const OFFICIAL_WHATSAPP_NUMBER = '0716992185';
export const OFFICIAL_WHATSAPP_URL = 'https://wa.me/94716992185';
export const OFFICIAL_FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61590227141219';
export const OFFICIAL_INSTAGRAM_URL = 'https://www.instagram.com/laknexus/';
export const OFFICIAL_TIKTOK_URL = 'https://www.tiktok.com/@laknexus?is_from_webapp=1&sender_device=pc';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 'public',
  brandName: 'LakNexus',
  tagline: 'Transforming ideas and business challenges into powerful digital software systems.',
  contactEmail: OFFICIAL_EMAIL,
  solutionsEmail: OFFICIAL_EMAIL,
  whatsappNumber: OFFICIAL_WHATSAPP_NUMBER,
  whatsappUrl: OFFICIAL_WHATSAPP_URL,
  consultationHours: OFFICIAL_CONSULTATION_HOURS,
  primaryCurrency: PRIMARY_CURRENCY,
  facebookUrl: OFFICIAL_FACEBOOK_URL,
  instagramUrl: OFFICIAL_INSTAGRAM_URL,
  tiktokUrl: OFFICIAL_TIKTOK_URL,
  headerLinks: [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Services', href: '/services' },
    { label: 'Solutions', href: '/solutions' },
    { label: 'Projects', href: '/projects' },
    { label: 'Contact', href: '/contact' },
  ],
  footerServices: [
    { label: 'Web Architecture', href: '/services#core-web' },
    { label: 'Custom Software', href: '/services#core-custom' },
    { label: 'Enterprise SaaS', href: '/services#core-saas' },
    { label: 'Mobile Apps', href: '/services#core-mobile' },
    { label: 'Business Systems', href: '/services#core-erp' },
    { label: 'AI Integrations', href: '/services#core-ai' },
  ],
  footerSolutions: [
    { label: 'LakNexus SmartOMS', href: '/solutions#smartoms' },
    { label: 'NexiPDF', href: '/solutions#nexipdf' },
    { label: 'NexiInvoice', href: '/solutions#nexiinvoice' },
  ],
  seoDefaults: {
    metaTitle: 'LakNexus — Enterprise Software Engineering & Digital Solutions',
    metaDescription:
      'LakNexus engineers custom software platforms, scalable cloud web applications, ERP systems, and proprietary tooling.',
    ogImage: STITCH_IMAGES.homeEngineeringHub,
    canonicalUrl: 'https://laknexus.cloud',
    noIndex: false,
  },
  updatedBy: 'system',
};

export const DEFAULT_CMS_PAGES: Record<CmsPageId, CmsPageDocument> = {
  home: {
    pageId: 'home',
    title: 'Home Hub (Landing)',
    slug: '/',
    status: 'published',
    version: 24,
    updatedBy: 'system',
    updatedByName: 'LakNexus Architecture',
    seo: {
      metaTitle: 'LakNexus | Enterprise Architecture & Scalable Cloud Engineering',
      metaDescription:
        'Building the digital future. LakNexus crafts high-resilience digital ecosystems, modern product platforms, and high-performance cloud applications.',
      ogImage: STITCH_IMAGES.homeEngineeringHub,
      canonicalUrl: 'https://laknexus.cloud/',
      noIndex: false,
    },
    sections: [
      {
        id: 'sec-hero',
        type: 'hero',
        label: 'Hero Section',
        anchorId: 'hero',
        visible: true,
        paddingSize: 'spacious',
        eyebrow: 'Next-Gen Digital Systems',
        badgeText: 'v2.5 Architecture',
        headline: 'BUILDING THE',
        highlightText: 'DIGITAL FUTURE.',
        subheadline: 'Where Ideas Become Powerful Digital Solutions.',
        bodyText:
          'From professional enterprise websites to intelligent cloud platforms, LakNexus transforms complex operational challenges into engineered software ecosystems.',
        primaryCtaLabel: 'Start Your Project',
        primaryCtaUrl: '/contact',
        secondaryCtaLabel: 'Explore Our Work',
        secondaryCtaUrl: '/projects',
        meshPreset: 'faceted_crystal',
        glowIntensity: 78,
        particlesEnabled: true,
        parallaxEnabled: true,
        stats: [
          { value: '99.99%', label: 'Target Uptime' },
          { value: '<45ms', label: 'Edge Response' },
          { value: '100%', label: 'Clean Code' },
        ],
      },
      {
        id: 'sec-marquee',
        type: 'marquee',
        label: 'Capabilities Ticker',
        anchorId: 'capabilities-strip',
        visible: true,
        paddingSize: 'compact',
        headline: 'Capability Spectrum',
        subheadline: 'Core engineering disciplines',
        items: [
          { id: 'm1', title: 'Web Architecture', icon: 'globe' },
          { id: 'm2', title: 'Custom Software', icon: 'code' },
          { id: 'm3', title: 'Web Applications', icon: 'layers' },
          { id: 'm4', title: 'Mobile Ecosystem', icon: 'smartphone' },
          { id: 'm5', title: 'Business Systems', icon: 'database' },
          { id: 'm6', title: 'Digital Innovation', icon: 'sparkles' },
        ],
      },
      {
        id: 'sec-about',
        type: 'about_preview',
        label: 'About Preview Grid',
        anchorId: 'about-preview',
        visible: true,
        paddingSize: 'spacious',
        eyebrow: 'About LakNexus',
        headline: 'Technology Built Around Your Vision.',
        subheadline:
          'LakNexus is a premier technology and software development firm focused on building agile digital products, enterprise software systems, and innovative business solutions designed for lasting technological leverage.',
        primaryCtaLabel: 'Discover the LakNexus Philosophy',
        primaryCtaUrl: '/about',
        imageUrl: STITCH_IMAGES.homeEngineeringHub,
        items: [
          { id: 'a1', title: 'Practical Solving', description: 'Real solutions to friction points.', icon: 'lightbulb' },
          { id: 'a2', title: 'Modern Stack', description: 'Cloud-native enterprise tools.', icon: 'cpu' },
          { id: 'a3', title: 'Business-Driven', description: 'Engineered to drive revenue.', icon: 'trending' },
          { id: 'a4', title: 'Flexible Scale', description: 'Modular components that evolve.', icon: 'layers' },
          { id: 'a5', title: 'Long-term Value', description: 'Maintainable architectures built with zero technical debt shortcuts.', icon: 'shield' },
        ],
      },
      {
        id: 'sec-services',
        type: 'services_grid',
        label: 'Services Grid (6 Cards)',
        anchorId: 'services-overview',
        visible: true,
        paddingSize: 'spacious',
        eyebrow: 'Capabilities & Expertise',
        headline: 'Tailored Engineering for Modern Enterprise.',
        subheadline:
          'Every solution is architected with purpose, balancing clean design aesthetics with hardened enterprise stability.',
        items: [
          {
            id: 'srv1',
            title: 'Web Design & Development',
            description:
              'High-impact business portals, conversion-focused landing experiences, and e-commerce platforms engineered for instantaneous loading speeds.',
            tagList: ['Next.js', 'Tailwind CSS', 'Headless CMS'],
            href: '/services#core-web',
            linkLabel: 'Explore Capability',
            icon: 'globe',
          },
          {
            id: 'srv2',
            title: 'Custom Software Development',
            description:
              'Bespoke internal platforms, custom ERP modules, inventory management systems, and specialized business logic pipelines.',
            tagList: ['Node.js', 'Go Microservices', 'PostgreSQL'],
            href: '/services#core-custom',
            linkLabel: 'Explore Capability',
            icon: 'terminal',
          },
          {
            id: 'srv3',
            title: 'Web Applications',
            description:
              'High-throughput interactive web platforms, multi-tenant SaaS interfaces, and real-time collaborative command dashboards.',
            tagList: ['React SPA', 'WebSockets', 'GraphQL'],
            href: '/services#core-saas',
            linkLabel: 'Explore Capability',
            icon: 'layout',
          },
          {
            id: 'srv4',
            title: 'Mobile App Development',
            description:
              'Fluid Android & cross-platform business applications designed for operational field teams and customer mobility touchpoints.',
            tagList: ['React Native', 'Flutter', 'Offline First'],
            href: '/services#core-mobile',
            linkLabel: 'Explore Capability',
            icon: 'smartphone',
          },
          {
            id: 'srv5',
            title: 'Business Management Systems',
            description:
              'Integrated order processing, inventory synchronization, financial reporting modules, and multi-channel fulfillment backbones.',
            tagList: ['OMS', 'Automated Invoicing', 'ERP Connector'],
            href: '/services#core-erp',
            linkLabel: 'Explore Capability',
            icon: 'building',
          },
          {
            id: 'srv6',
            title: 'AI & Technology Integration',
            description:
              'Embedded LLM logic pipelines, vector embeddings, document parsing automation, and contextual predictive data insights.',
            tagList: ['Vector DBs', 'RAG Pipelines', 'Automated OCR'],
            href: '/services#core-ai',
            linkLabel: 'Explore Capability',
            icon: 'brain',
          },
        ],
      },
      {
        id: 'sec-advantages',
        type: 'advantages_grid',
        label: 'Value Propositions (5 Pillars)',
        anchorId: 'advantage',
        visible: true,
        paddingSize: 'spacious',
        eyebrow: 'The LakNexus Advantage',
        headline: 'More Than Development. We Build Solutions.',
        subheadline:
          "We don't merely write lines of code; we analyze operational models and craft software assets that create concrete commercial momentum.",
        items: [
          { id: 'adv1', code: '01', title: 'Deep Analysis', description: 'Comprehensive diagnosis of your genuine business bottlenecks before a single line is written.' },
          { id: 'adv2', code: '02', title: 'Purposeful UI/UX', description: 'Clean, human-centered interaction architecture that reduces staff training time and error rates.' },
          { id: 'adv3', code: '03', title: 'Modern Engine', description: 'Engineered on contemporary distributed standards that stay secure and future-proof.' },
          { id: 'adv4', code: '04', title: 'Infinite Scaling', description: 'Architectures constructed to absorb massive traffic surges without latency spikes.' },
          { id: 'adv5', code: '05', title: 'Continuous Care', description: 'Proactive monitoring, telemetry audits, and continuous iterative performance improvements.' },
        ],
      },
      {
        id: 'sec-pipeline',
        type: 'pipeline_steps',
        label: 'Development Pipeline (6 Stages)',
        anchorId: 'pipeline',
        visible: true,
        paddingSize: 'spacious',
        eyebrow: 'Systematic Delivery',
        headline: 'Our Development Pipeline.',
        subheadline: 'A disciplined, zero-ambiguity execution framework that transforms concept into production software.',
        items: [
          { id: 'p1', code: '01', title: 'Discovery', description: 'Requirements elicitation, constraint analysis, and project scope definition.' },
          { id: 'p2', code: '02', title: 'Strategy', description: 'Technical architecture blueprint, cloud stack selection, and timeline roadmap.' },
          { id: 'p3', code: '03', title: 'UI/UX Design', description: 'Interactive wireframing, high-fidelity design systems, and rapid prototyping.' },
          { id: 'p4', code: '04', title: 'Development', description: 'Clean code implementation, API fabrication, modular database integration.' },
          { id: 'p5', code: '05', title: 'Testing', description: 'Automated test suites, penetration checks, load tests, and production rollout.' },
          { id: 'p6', code: '06', title: 'Support', description: 'Ongoing telemetry, proactive patches, continuous feature improvements.' },
        ],
      },
      {
        id: 'sec-projects',
        type: 'featured_projects',
        label: 'Featured Projects Showcase',
        anchorId: 'featured-projects',
        visible: true,
        paddingSize: 'spacious',
        eyebrow: 'Showcase & Portfolio',
        headline: 'Engineered For Impact.',
        subheadline: 'Representative architecture case study samples demonstrating our distributed systems standards.',
        primaryCtaLabel: 'Explore All Projects',
        primaryCtaUrl: '/projects',
      },
      {
        id: 'sec-products',
        type: 'products_suite',
        label: 'Proprietary Product Suite',
        anchorId: 'product-suite',
        visible: true,
        paddingSize: 'spacious',
        eyebrow: 'Proprietary IP & Products',
        headline: 'LakNexus Product Suite.',
        subheadline:
          'Independent software products developed by our lab to automate workflows, document processing, and e-commerce orders.',
        primaryCtaLabel: 'Explore Solutions Hub',
        primaryCtaUrl: '/solutions',
      },
      {
        id: 'sec-stack',
        type: 'tech_stack',
        label: 'Engineering Ecosystem Stack',
        anchorId: 'tech-stack',
        visible: true,
        paddingSize: 'spacious',
        eyebrow: 'Technical Stack',
        headline: 'Our Engineering Ecosystem.',
        subheadline:
          'Proven frameworks and enterprise tooling selected for developer velocity, security isolation, and massive horizontal scaling.',
        items: [
          {
            id: 'st1',
            title: '01 / Frontend',
            tagList: ['Next.js 15 / SSR::Primary', 'React 19::Core', 'TypeScript::Strict', 'Tailwind CSS::Tokenized', 'Vue.js 3::Modular'],
          },
          {
            id: 'st2',
            title: '02 / Backend',
            tagList: ['Node.js / Express::Async', 'Golang::Ultra-Fast', 'Python FastAPI::AI Micro', 'REST & GraphQL::Protocols', 'gRPC::Inter-RPC'],
          },
          {
            id: 'st3',
            title: '03 / Data Layer',
            tagList: ['PostgreSQL::ACID', 'Redis Cache::In-Memory', 'Firestore::Real-Time', 'Prisma ORM::Type-Safe', 'Weaviate / Vector::Embeds'],
          },
          {
            id: 'st4',
            title: '04 / DevOps & Cloud',
            tagList: ['AWS / GCP::Multi-Zone', 'Docker / K8s::Containers', 'Cloudflare Edge::WAF & CDN', 'GitHub Actions::CI/CD', 'Terraform::IaC'],
          },
          {
            id: 'st5',
            title: '05 / AI & Tooling',
            tagList: ['Gemini / LLM APIs::Reasoning', 'LangChain::Orchestration', 'Stripe Billing::Payments', 'Jest / Playwright::QA Test', 'OpenAPI / Swagger::Spec'],
          },
        ],
      },
      {
        id: 'sec-cta',
        type: 'cta_banner',
        label: 'Global Call-to-Action',
        anchorId: 'cta',
        visible: true,
        paddingSize: 'spacious',
        eyebrow: 'Currently Accepting Select Client Projects',
        headline: "Have an Idea? Let's Build Something",
        highlightText: 'Extraordinary.',
        subheadline:
          "Tell us about your technical goals, bottlenecks, or product vision. Let's discuss how LakNexus can design and engineer your scalable digital future.",
        primaryCtaLabel: 'Start a Project',
        primaryCtaUrl: '/contact',
        secondaryCtaLabel: 'Schedule Architecture Call',
        secondaryCtaUrl: '/contact#discovery-form',
      },
    ],
  },
  about: {
    pageId: 'about',
    title: 'About LakNexus',
    slug: '/about',
    status: 'published',
    version: 19,
    updatedBy: 'system',
    updatedByName: 'LakNexus Architecture',
    seo: {
      metaTitle: 'About LakNexus | Engineering Rigor & Digital Architecture',
      metaDescription:
        'LakNexus is an IT solutions and software development brand focused on creating resilient digital solutions for businesses, startups, and individuals.',
      ogImage: STITCH_IMAGES.aboutCore,
      canonicalUrl: 'https://laknexus.cloud/about',
      noIndex: false,
    },
    sections: [
      {
        id: 'about-hero',
        type: 'hero',
        label: 'About Hero',
        anchorId: 'about-hero',
        visible: true,
        paddingSize: 'spacious',
        eyebrow: 'About LakNexus',
        headline: "Engineering Tomorrow's",
        highlightText: 'Digital Landscape',
        subheadline:
          'LakNexus is an IT solutions and software development brand focused on creating digital solutions for businesses, startups, and individuals.',
        imageUrl: STITCH_IMAGES.aboutCore,
        stats: [
          { value: '99.98%', label: 'Engineered Reliability', sublabel: 'Fault-tolerant clusters' },
          { value: '10x', label: 'Deploy Velocity', sublabel: 'Automated CI/CD pipelines' },
        ],
      },
      {
        id: 'about-integrity',
        type: 'about_preview',
        label: 'Structural Integrity Manifesto',
        anchorId: 'integrity',
        visible: true,
        paddingSize: 'spacious',
        eyebrow: 'Structural Integrity',
        headline: 'Bridging commercial friction with structural software elegance.',
        subheadline:
          'In modern technology, velocity without architectural rigor produces compound technical debt. At LakNexus, we reject temporary quick-fixes and trend-chasing abstractions. We believe true innovation begins by decomposing complex business challenges into modular, verifiable, and deeply resilient software components.',
        imageUrl: STITCH_IMAGES.aboutCore,
        items: [
          { id: 'int-1', code: '01 // Dependable', description: 'Deterministic code routines designed to run uninterrupted across heavy enterprise workloads.' },
          { id: 'int-2', code: '02 // Scalable', description: 'Decoupled micro-architectures that adapt seamlessly alongside organizational expansion.' },
        ],
      },
      {
        id: 'about-pillars',
        type: 'advantages_grid',
        label: 'Vision & Mission',
        anchorId: 'vision-mission',
        visible: true,
        paddingSize: 'spacious',
        eyebrow: 'Strategic Pillars',
        headline: 'Purpose In Every Codebase',
        subheadline: 'Clear strategic horizon paired with disciplined daily engineering execution.',
        items: [
          {
            id: 'vis-1',
            badge: 'Strategic Horizon',
            title: 'Our Vision',
            description:
              '"To empower organizations worldwide with intelligent, scalable software infrastructure that elevates productivity and drives meaningful digital progress."',
            meta: 'HORIZON // 2030+ • GLOBAL FOOTPRINT',
          },
          {
            id: 'mis-1',
            badge: 'Operating Mandate',
            title: 'Our Mission',
            description:
              '"To craft purposeful digital products and robust custom software through disciplined engineering, user-centric design, and reliable modern technology."',
            meta: 'OPERATIONAL // PRAGMATIC • END-TO-END DELIVERY',
          },
        ],
      },
      {
        id: 'about-cta',
        type: 'cta_banner',
        label: 'About Bottom CTA',
        anchorId: 'about-cta',
        visible: true,
        paddingSize: 'spacious',
        eyebrow: 'Engineering Synergy',
        headline: "Ready to partner with LakNexus? Let's discuss",
        highlightText: 'your roadmap.',
        subheadline:
          'From early-stage product design sprints to enterprise-scale systems migrations, we accelerate your velocity with uncompromised engineering precision.',
        primaryCtaLabel: 'Schedule a Consultation',
        primaryCtaUrl: '/contact',
        secondaryCtaLabel: 'View Architecture Case Studies',
        secondaryCtaUrl: '/projects',
      },
    ],
  },
  services: {
    pageId: 'services',
    title: 'Services Directory',
    slug: '/services',
    status: 'published',
    version: 19,
    updatedBy: 'system',
    updatedByName: 'LakNexus Architecture',
    seo: {
      metaTitle: 'Services | LakNexus Software Engineering & Solutions',
      metaDescription:
        'Explore Web Architecture, Custom Software, High-Performance Web Apps, Mobile Engineering, ERP Systems, and AI Integrations.',
      ogImage: STITCH_IMAGES.serviceWeb,
      canonicalUrl: 'https://laknexus.cloud/services',
      noIndex: false,
    },
    sections: [
      {
        id: 'srv-hero',
        type: 'hero',
        label: 'Services Hero',
        anchorId: 'services-hero',
        visible: true,
        paddingSize: 'spacious',
        eyebrow: 'Next-Gen Architecture • Production Grade',
        headline: 'Comprehensive Software Engineering &',
        highlightText: 'Digital Solutions',
        subheadline:
          'Purpose-built services designed to scale your operations, modernize legacy systems, and launch transformative digital experiences with cryptographic reliability and sub-second latency.',
        primaryCtaLabel: 'Explore Capabilities',
        primaryCtaUrl: '#service-cores',
        secondaryCtaLabel: 'Request Specification',
        secondaryCtaUrl: '/contact',
      },
      {
        id: 'srv-cta',
        type: 'cta_banner',
        label: 'Services Bottom CTA',
        anchorId: 'services-cta',
        visible: true,
        paddingSize: 'spacious',
        eyebrow: 'Accepting New Enterprise Projects',
        headline: 'Ready to Build Your Next',
        highlightText: 'High-Performance Software System?',
        subheadline:
          "Schedule a 45-minute technical discovery session with our senior architects. We'll analyze your requirements, identify architectural bottlenecks, and provide an initial feasibility roadmap.",
        primaryCtaLabel: 'Initiate Project Inquiry',
        primaryCtaUrl: '/contact',
      },
    ],
  },
  solutions: {
    pageId: 'solutions',
    title: 'Solutions Matrix',
    slug: '/solutions',
    status: 'published',
    version: 21,
    updatedBy: 'system',
    updatedByName: 'LakNexus Architecture',
    seo: {
      metaTitle: 'Solutions & Proprietary Products | LakNexus',
      metaDescription:
        'Discover LakNexus SmartOMS, NexiPDF WebAssembly document engine, and NexiInvoice automated B2B ledger platform.',
      ogImage: STITCH_IMAGES.homeEngineeringHub,
      canonicalUrl: 'https://laknexus.cloud/solutions',
      noIndex: false,
    },
    sections: [
      {
        id: 'sol-hero',
        type: 'hero',
        label: 'Solutions Hero',
        anchorId: 'solutions-hero',
        visible: true,
        paddingSize: 'spacious',
        eyebrow: 'Proprietary Software Pipeline • v2.4 Kernel',
        headline: 'Innovative Digital Products &',
        highlightText: 'Enterprise Solutions',
        subheadline:
          'Explore proprietary software platforms and deep digital tooling precision-engineered within the LakNexus ecosystem to scale commerce, document logic, and automated ledger infrastructure.',
      },
    ],
  },
  projects: {
    pageId: 'projects',
    title: 'Projects & Portfolio',
    slug: '/projects',
    status: 'published',
    version: 18,
    updatedBy: 'system',
    updatedByName: 'LakNexus Architecture',
    seo: {
      metaTitle: 'Projects & Case Studies | LakNexus Engineering',
      metaDescription:
        'Explore architecture case study samples spanning Enterprise SaaS, Logistics, Fintech, Mobile, and AI automation.',
      ogImage: STITCH_IMAGES.projNovaCommerce,
      canonicalUrl: 'https://laknexus.cloud/projects',
      noIndex: false,
    },
    sections: [
      {
        id: 'prj-hero',
        type: 'hero',
        label: 'Portfolio Hero',
        anchorId: 'projects-hero',
        visible: true,
        paddingSize: 'spacious',
        eyebrow: 'Architecture Repository • Case Study Samples',
        headline: 'Engineered Case Studies &',
        highlightText: 'System Blueprints.',
        subheadline:
          'Reference architectures and representative engineering case study samples spanning distributed commerce, telemetry dispatch, mobile security, and automated intelligence.',
        primaryCtaLabel: 'Start Discovery Call',
        primaryCtaUrl: '/contact',
        secondaryCtaLabel: 'Explore Tech Stack',
        secondaryCtaUrl: '/#tech-stack',
      },
    ],
  },
  contact: {
    pageId: 'contact',
    title: 'Contact & Inquiry',
    slug: '/contact',
    status: 'published',
    version: 16,
    updatedBy: 'system',
    updatedByName: 'LakNexus Architecture',
    seo: {
      metaTitle: 'Contact & Project Discovery | LakNexus',
      metaDescription:
        'Connect directly with the LakNexus engineering team for technical consultation, project scoping, and reciprocal NDA intake.',
      ogImage: STITCH_IMAGES.homeEngineeringHub,
      canonicalUrl: 'https://laknexus.cloud/contact',
      noIndex: false,
    },
    sections: [
      {
        id: 'cnt-hero',
        type: 'hero',
        label: 'Contact Hero',
        anchorId: 'contact-hero',
        visible: true,
        paddingSize: 'standard',
        eyebrow: 'Direct Engineering Channel',
        headline: "Let's Build Something",
        highlightText: 'Extraordinary',
        subheadline:
          'Have a project in mind, an architectural challenge, or a digital idea to explore? Connect directly with our engineering team for precision consultation.',
      },
    ],
  },
};

export const DEFAULT_PROJECTS: PortfolioProject[] = [
  {
    id: 'prj-novacommerce',
    title: 'NovaCommerce Engine',
    slug: 'novacommerce-engine',
    client: 'Case Study Sample • Commerce',
    category: 'Enterprise SaaS',
    summary:
      'Legacy monolithic commerce was crashing during flash drops. Engineered a decoupled omnichannel microservice architecture with sub-second inventory write reconciliation across global hubs.',
    description:
      'Headless E-Commerce & Real-Time Inventory Sync platform engineered for flash-sale concurrency without overselling or database lock contention.',
    challenge:
      'Legacy monolithic checkouts suffered database deadlocks and cache stampedes during high-concurrency product drops.',
    architecture:
      'Event-driven Next.js edge storefront backed by stateless Go inventory reservation workers, Redis distributed locks, and ACID PostgreSQL sharding.',
    techStack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    metrics: [
      { label: 'Architecture Pattern', value: 'Event-Driven' },
      { label: 'Inventory Sync', value: 'Sub-Second' },
      { label: 'Storefront Stack', value: 'Headless SSR' },
    ],
    imageUrl: STITCH_IMAGES.projNovaCommerce,
    liveUrl: '',
    repoUrl: '',
    version: 'v3.2',
    status: 'published',
    featured: true,
    isSample: true,
    viewsCount: 284,
    sortOrder: 1,
  },
  {
    id: 'prj-aerofleet',
    title: 'AeroFleet Logistics Suite',
    slug: 'aerofleet-logistics-suite',
    client: 'Case Study Sample • Telemetry',
    category: 'Logistics',
    summary:
      'Disjointed telematics delayed commercial fleet visibility. Architected a live WebSocket stream ingestion pipeline paired with high-performance graph route optimization in Python microservices.',
    description:
      'Real-Time Dispatch & Route Optimization Engine integrating multi-carrier GPS telemetry, ETA recalculation, and warehouse bay scheduling.',
    challenge:
      'Polling-based dispatch consoles lagged behind active vehicle routes and caused dock scheduling collisions.',
    architecture:
      'High-frequency WebSocket telemetry aggregator streaming updates into a spatial routing service with live Leaflet/deck map layers.',
    techStack: ['Vite', 'Tailwind', 'WebSockets', 'Python'],
    metrics: [
      { label: 'Ingestion Protocol', value: 'WebSockets' },
      { label: 'Routing Core', value: 'Graph Engine' },
      { label: 'Deployment Mode', value: 'Multi-Region' },
    ],
    imageUrl: STITCH_IMAGES.projAeroFleet,
    liveUrl: '',
    repoUrl: '',
    version: 'v1.8',
    status: 'published',
    featured: true,
    isSample: true,
    viewsCount: 192,
    sortOrder: 2,
  },
  {
    id: 'prj-apexcrm',
    title: 'ApexCRM Cloud Platform',
    slug: 'apexcrm-cloud-platform',
    client: 'Case Study Sample • Revenue Ops',
    category: 'Web Applications',
    summary:
      'Sales cycles stalled due to siloed communication records. Delivered a Next.js server-rendered enterprise hub with real-time lead score indexing and dynamic deal state transitions.',
    description:
      'Lifecycle Automation & Pipeline Analytics system unifying inbound discovery briefs, automated qualification rules, and executive forecasting.',
    challenge:
      'Fragmented spreadsheets and email threads obscured pipeline bottlenecks across distributed account teams.',
    architecture:
      'Type-safe Next.js App Router workspace backed by an indexed Express API layer and document aggregation pipeline.',
    techStack: ['Next.js', 'Express', 'MongoDB Atlas'],
    metrics: [
      { label: 'Rendering', value: 'Hybrid SSR' },
      { label: 'Pipeline Model', value: 'State Machine' },
      { label: 'Security', value: 'Tenant Isolated' },
    ],
    imageUrl: STITCH_IMAGES.projApexCrm,
    liveUrl: '',
    repoUrl: '',
    version: 'v4.0',
    status: 'published',
    featured: false,
    isSample: true,
    viewsCount: 311,
    sortOrder: 3,
  },
  {
    id: 'prj-pulsehealth',
    title: 'PulseHealth Mobile Portal',
    slug: 'pulsehealth-mobile-portal',
    client: 'Case Study Sample • Healthcare',
    category: 'Mobile',
    summary:
      'Strict patient privacy demanded zero unencrypted local cache on mobile devices. Engineered biometric hardware-backed session authentication and encrypted medical scheduling pipelines.',
    description:
      'Encrypted Patient Scheduling & Health Records application built for cross-platform reliability with offline queue resilience.',
    challenge:
      'Clinicians and patients required reliable appointment and diagnostic access even inside low-signal hospital wings.',
    architecture:
      'React Native client using enclave key storage, encrypted offline persistence, and containerized backend APIs.',
    techStack: ['React Native', 'Docker', 'PostgreSQL'],
    metrics: [
      { label: 'Device Auth', value: 'Biometric' },
      { label: 'Local Cache', value: 'Encrypted' },
      { label: 'Targets', value: 'iOS & Android' },
    ],
    imageUrl: STITCH_IMAGES.projPulseHealth,
    liveUrl: '',
    repoUrl: '',
    version: 'v2.1',
    status: 'published',
    featured: false,
    isSample: true,
    viewsCount: 189,
    sortOrder: 4,
  },
  {
    id: 'prj-finedge',
    title: 'FinEdge Automated Ledger',
    slug: 'finedge-automated-ledger',
    client: 'Case Study Sample • Fintech',
    category: 'Fintech',
    summary:
      'Cross-border settlements created heavy monthly reconciliation overhead. Implemented an event-driven automation workflow connected to an immutable append-only ledger.',
    description:
      'Multi-Entity Reconciliation & Audit Engine eliminating manual CSV cross-checks with deterministic double-entry ledger verification.',
    challenge:
      'Disparate payout currencies and banking webhooks created reconciliation drift at month-end close.',
    architecture:
      'Strictly typed TypeScript reconciliation engine paired with append-only PostgreSQL journal tables and automated workflow webhooks.',
    techStack: ['TypeScript', 'PostgreSQL', 'n8n'],
    metrics: [
      { label: 'Ledger Model', value: 'Append-Only' },
      { label: 'Verification', value: 'Double-Entry' },
      { label: 'Auditability', value: 'Full Trail' },
    ],
    imageUrl: STITCH_IMAGES.projFinEdge,
    liveUrl: '',
    repoUrl: '',
    version: 'v5.4',
    status: 'published',
    featured: false,
    isSample: true,
    viewsCount: 145,
    sortOrder: 5,
  },
  {
    id: 'prj-synapse-ai',
    title: 'Synapse AI Document Parser',
    slug: 'synapse-ai-document-parser',
    client: 'Case Study Sample • AI Systems',
    category: 'AI & Automation',
    summary:
      'Unstructured PDF invoices and regulatory filings caused processing logjams. Engineered an asynchronous Python OCR and schema normalizer running on containerized worker nodes.',
    description:
      'Intelligent Extraction & Semantic Indexing pipeline converting unstructured filings into validated JSON schemas with human-in-the-loop review.',
    challenge:
      'Manual document intake across varied vendor invoice formats slowed downstream ERP ingestion.',
    architecture:
      'Asynchronous Python Fastify worker cluster running OCR extraction, Pydantic schema validation, and vector indexing.',
    techStack: ['Python', 'Fastify', 'Docker'],
    metrics: [
      { label: 'Extraction', value: 'Schema-Validated' },
      { label: 'Execution', value: 'Async Workers' },
      { label: 'Deployment', value: 'Dockerized' },
    ],
    imageUrl: STITCH_IMAGES.projSynapseAi,
    liveUrl: '',
    repoUrl: '',
    version: 'v1.4',
    status: 'published',
    featured: true,
    isSample: true,
    viewsCount: 120,
    sortOrder: 6,
  },
];

export const DEFAULT_SERVICES: ServiceOffering[] = [
  {
    id: 'srv-web-architecture',
    code: 'CORE: 01 // FRONTEND ARCHITECTURE',
    categoryGroup: 'Web Engineering',
    title: 'Web Design & Custom Web Development',
    badge: 'High-Velocity UI/UX',
    description:
      'We craft high-converting corporate portals, enterprise e-commerce hubs, and dynamic web environments. Blending responsive aesthetic perfection with sub-second asset hydration, zero-layout-shift rendering, and robust accessibility standards.',
    techChips: ['Next.js 15+', 'TypeScript', 'Headless CMS', 'Micro-Frontends', 'Tailwind CSS'],
    highlights: [
      { title: 'Corporate Web Portals', detail: 'Global multilingual sites with role-based asset distribution.' },
      { title: 'Modern E-Commerce', detail: 'Fast checkout flows, omnichannel inventory sync & multi-currency.' },
      { title: 'Core Web Vitals Focus', detail: 'Speed-optimized edge SSR, clean hydration, and responsive assets.' },
      { title: 'Design System Kits', detail: 'Figma token sync directly to living component repositories.' },
    ],
    imageUrl: STITCH_IMAGES.serviceWeb,
    previewType: 'image',
    ctaLabel: 'Initiate Web Architecture Plan',
    ctaHref: '/contact',
    footerMeta: 'SCOPE: 4-8 WEEKS TYPICAL DELIVERY',
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'srv-custom-software',
    code: 'CORE: 02 // ENGINE SYSTEMS',
    categoryGroup: 'Enterprise Software',
    title: 'Custom Software Development',
    badge: 'Bespoke Enterprise',
    description:
      'When off-the-shelf software throttles your operational throughput, we build tailored ERPs, automated CRM engines, complex order pipelines, and mission-critical internal business platforms engineered around your exact corporate logic.',
    techChips: ['Go • Rust', 'PostgreSQL • Redis', 'gRPC • Kafka', 'Docker / K8s'],
    highlights: [
      { title: 'Bespoke ERP / CRM Hubs', detail: 'Custom schema designed for your exact organizational workflows.' },
      { title: 'Order Execution Pipelines', detail: 'Distributed transaction engines with idempotent processing & ledger audits.' },
      { title: 'Internal Admin Tooling', detail: 'Zero-friction control centers for customer support, ops, and compliance.' },
      { title: 'Enterprise RBAC & SSO', detail: 'OAuth 2.0, SAML, and identity provider integration with granular role enforcement.' },
    ],
    imageUrl: STITCH_IMAGES.serviceEnterprise,
    previewType: 'image',
    ctaLabel: 'Commission Custom Engine',
    ctaHref: '/contact',
    footerMeta: 'CADENCE: AGILE 2-WEEK SPRINTS',
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'srv-high-perf-apps',
    code: 'CORE: 03 // REAL-TIME SAAS',
    categoryGroup: 'Web Engineering',
    title: 'High-Performance Web Applications',
    badge: 'Sub-Second Reactive',
    description:
      'Complex SaaS platforms requiring massive concurrent connections, live charting, and multi-tenant isolation. We build ultra-low-latency real-time web applications with WebSockets, optimistic UI updates, and intelligent edge hydration.',
    techChips: ['WebSockets', 'React • Next.js', 'TanStack • Zustand', 'Multi-Tenant Cloud'],
    highlights: [
      { title: 'Interactive SaaS Dashboards', detail: 'Live streaming charts, customizable widget canvas, and CSV/PDF edge exports.' },
      { title: 'Bi-Directional Sync Engines', detail: 'Full state sync across collaborative users with conflict resolution.' },
      { title: 'Multi-Tenant Isolation', detail: 'Row-level security, logical tenant separation, and metered billing gates.' },
      { title: 'Virtualized Data Views', detail: 'Virtual lists rendering large datasets cleanly without browser frame drops.' },
    ],
    imageUrl: '',
    previewType: 'telemetry_bar',
    ctaLabel: 'Architect SaaS Platform',
    ctaHref: '/contact',
    footerMeta: 'DESIGN GOAL: HIGH-THROUGHPUT INTERACTIVITY',
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'srv-mobile-engineering',
    code: 'CORE: 04 // CROSS-PLATFORM MOBILE',
    categoryGroup: 'Mobile',
    title: 'Mobile Application Engineering',
    badge: 'Offline-First Engine',
    description:
      'Industrial enterprise applications built for iOS, Android, and rugged handheld hardware, featuring robust offline-first synchronization, local encrypted storage, hardware scanner integrations, and native device feature access.',
    techChips: ['Flutter • Kotlin', 'React Native', 'Local Encrypted DB', 'Biometric Auth'],
    highlights: [
      { title: 'Offline-First Architecture', detail: 'Seamless operation in remote field environments with automatic queue sync.' },
      { title: 'Hardware & Scanner Sync', detail: 'Barcode scanners, RFID readers, and Bluetooth thermal printers.' },
      { title: 'Cryptographic Field Security', detail: 'Hardware-backed key storage and encrypted local persistence.' },
      { title: 'MDM & Store Publishing', detail: 'App Store, Google Play, or private Enterprise MDM distribution setup.' },
    ],
    imageUrl: STITCH_IMAGES.serviceMobile,
    previewType: 'image',
    ctaLabel: 'Deploy Mobile Initiative',
    ctaHref: '/contact',
    footerMeta: 'TARGET: IOS • ANDROID • MDM',
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'srv-business-erp',
    code: 'CORE: 05 // OPERATIONS CORE',
    categoryGroup: 'Enterprise Software',
    title: 'Business Management Systems & ERP',
    badge: 'ERP Modernization',
    description:
      'Unify fragmented operations under one synchronized digital nerve center. From our proprietary LakNexus SmartOMS modular architecture to bespoke multi-warehouse inventory, procurement control, and ledger accounting.',
    techChips: ['SmartOMS Core', 'Supply Chain EDI', 'Multi-Ledger Accounting', 'Stock Routing'],
    highlights: [
      { title: 'Multi-Warehouse Inventory', detail: 'Automated stock depletion, reorder thresholds, and bin-level tracking.' },
      { title: 'NexiInvoice & Billing', detail: 'Tax compliance engines, recurring billing workflows, and invoice reconciliations.' },
      { title: 'Operational Synchronization', detail: 'Clean synchronization across sales points, warehouse floors, and accounting.' },
      { title: 'Executive Command Center', detail: 'Macro KPIs, margin tracking, cashflow visibility, and structured reporting.' },
    ],
    imageUrl: '',
    previewType: 'erp_panel',
    ctaLabel: 'Evaluate ERP Transformation',
    ctaHref: '/solutions',
    footerMeta: 'MODULAR CORE INTEGRATION',
    isActive: true,
    sortOrder: 5,
  },
  {
    id: 'srv-ai-integration',
    code: 'CORE: 06 // INTELLIGENT AUTOMATION',
    categoryGroup: 'Cloud & AI',
    title: 'AI & Technology Integration',
    badge: 'Private LLM & Agents',
    description:
      'We bridge modern generative AI and predictive machine learning models into your existing workflows. From structured document parsing with NexiPDF to resilient webhook automations and private vector search retrieval (RAG).',
    techChips: ['Gemini • LangChain', 'Pinecone • pgvector', 'NexiPDF Engine', 'Structured Schemas'],
    highlights: [
      { title: 'Smart Document Parsing', detail: 'Automated text & table extraction from PDFs, manifests, and receipts.' },
      { title: 'Enterprise RAG & Search', detail: 'Query internal documentation and logs with strict access controls.' },
      { title: 'Autonomous Event Webhooks', detail: 'Resilient microservice workflows triggered by operational events.' },
      { title: 'Predictive Business Analytics', detail: 'Demand forecasting and anomaly detection integrated into ops tools.' },
    ],
    imageUrl: STITCH_IMAGES.serviceAi,
    previewType: 'image',
    ctaLabel: 'Deploy AI Infrastructure',
    ctaHref: '/contact',
    footerMeta: 'PRIVACY-FIRST VPC & ACCESS CONTROLS',
    isActive: true,
    sortOrder: 6,
  },
];

export const DEFAULT_PRODUCTS: ProprietaryProduct[] = [
  {
    id: 'prod-smartoms',
    name: 'LakNexus SmartOMS',
    tagline: 'Next-Gen Order Management System for SMEs & Online Merchants',
    badge: 'In Development / Concept',
    statusCategory: 'In Development',
    version: 'v0.9.14-staging',
    summary:
      'Engineered to unify fractured multichannel sales streams into a single sovereign operational nervous system. Eliminates manual stock reconciliations and optimizes routing for distributed micro-warehouses.',
    description:
      'Centralized multichannel order ingestion, real-time SKU allocation across micro-warehouses, automated carrier selection, and unified turnaround SLA analytics.',
    features: [
      'Real-Time Inventory — Multi-depot stock synchronization',
      'Multichannel Ingest — Native Shopify, marketplace & custom webhook API',
      'Automated Dispatch — Least-cost freight allocation & label workflows',
      'Visual Operations — Fulfillment bottleneck and turnaround tracking',
    ],
    techSpecs: [
      { label: 'Engine Kernel', value: 'Go / Async Rust Worker Runtime' },
      { label: 'Database Topology', value: 'Distributed SQL + Redis Edge' },
      { label: 'Security Model', value: 'Tenant-Isolated Field Encryption' },
      { label: 'Target Release', value: 'Partner Preview & Sandbox' },
    ],
    imageUrl: '',
    ctaLabel: 'Request Sandbox Access',
    ctaHref: '#sandbox',
    previewKind: 'smartoms',
    isVisible: true,
    sortOrder: 1,
  },
  {
    id: 'prod-nexipdf',
    name: 'NexiPDF',
    tagline: 'High-Performance PDF & Document Manipulation Engine',
    badge: 'Public Beta v1.2',
    statusCategory: 'Beta Release',
    version: 'v1.2-beta',
    summary:
      'Eliminates document leakage by processing PDFs inside browser client memory through WebAssembly-compiled pipelines. Zero mandatory server uploads and fast local transformations.',
    description:
      'Client-side PDF merging, splitting, compression, watermarking, and structured OCR parsing designed for privacy-sensitive legal, finance, and enterprise teams.',
    features: [
      'Local Privacy Architecture — Client-side browser RAM execution',
      'Instant PDF Merging, Split & Byte-Level Optimization',
      'Configurable Watermark & Digital Seal Tooling',
    ],
    techSpecs: [
      { label: 'Runtime Engine', value: 'WebAssembly Client Sandbox' },
      { label: 'Server Transfer', value: '0.00 KB (Local Mode)' },
      { label: 'Fidelity', value: 'Vector Lossless' },
    ],
    imageUrl: '',
    ctaLabel: 'Explore Platform Preview',
    ctaHref: '#nexipdf-preview',
    previewKind: 'nexipdf',
    isVisible: true,
    sortOrder: 2,
  },
  {
    id: 'prod-nexiinvoice',
    name: 'NexiInvoice',
    tagline: 'Intelligent Billing & Invoice Automation Platform',
    badge: 'Development Concept',
    statusCategory: 'Concepts',
    version: 'Architecture Prototype',
    summary:
      'Constructed to automate cross-border B2B receivables through structured payment links, multi-currency parity rules, and direct ledger integration for service consultancies.',
    description:
      'AI-assisted itemized billing drafted from engineering worklogs, multi-currency reconciliation, and automated accounting ledger export.',
    features: [
      'Structured Itemized Billing from Sprint Milestones & Worklogs',
      'Multi-Currency Ledger & Tax Rule Matrices',
      'Automated Accounting Sync (QuickBooks / Xero / Stripe)',
    ],
    techSpecs: [
      { label: 'Status', value: 'Design Guild Prototype' },
      { label: 'Ledger Integration', value: 'Webhook + Double-Entry' },
    ],
    imageUrl: '',
    ctaLabel: 'Join Architecture Guild',
    ctaHref: '#sandbox',
    previewKind: 'nexiinvoice',
    isVisible: true,
    sortOrder: 3,
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-01',
    numberLabel: '01',
    question: 'What happens after I submit?',
    answer:
      'Your brief is routed to our Solutions Architecture Lead. We run an internal feasibility audit, estimate resourcing vectors, and arrange a 30-minute discovery call.',
    category: 'Intake',
    isVisible: true,
    sortOrder: 1,
  },
  {
    id: 'faq-02',
    numberLabel: '02',
    question: 'Do you sign NDAs before discovery?',
    answer:
      'Absolutely. If your project involves proprietary intellectual property or sensitive system internals, we can execute a bilateral NDA before inspecting technical schemas.',
    category: 'Legal',
    isVisible: true,
    sortOrder: 2,
  },
  {
    id: 'faq-03',
    numberLabel: '03',
    question: 'What is your typical project timeline?',
    answer:
      'Focused web portals and MVPs are typically delivered within 4–8 weeks. Complex enterprise systems, distributed pipelines, and full platform builds span 3–6 months in agile sprint cadences.',
    category: 'Delivery',
    isVisible: true,
    sortOrder: 3,
  },
];

export const DEFAULT_MEDIA_ASSETS: Omit<MediaAsset, 'uploadedBy'>[] = [
  {
    id: 'media-hub',
    name: 'Engineering Hub Hero Scene',
    url: STITCH_IMAGES.homeEngineeringHub,
    category: 'Hero & Brand',
    mimeType: 'image/jpeg',
    sizeBytes: 0,
  },
  {
    id: 'media-about',
    name: 'About Structural Core',
    url: STITCH_IMAGES.aboutCore,
    category: 'About',
    mimeType: 'image/jpeg',
    sizeBytes: 0,
  },
  {
    id: 'media-mesh',
    name: '3D Faceted Shader Mesh',
    url: STITCH_IMAGES.pageBuilderMeshPreview,
    category: 'CMS Shaders',
    mimeType: 'image/jpeg',
    sizeBytes: 0,
  },
  {
    id: 'media-srv-web',
    name: 'Web Engineering Preview',
    url: STITCH_IMAGES.serviceWeb,
    category: 'Services',
    mimeType: 'image/jpeg',
    sizeBytes: 0,
  },
  {
    id: 'media-srv-ent',
    name: 'Enterprise Systems Preview',
    url: STITCH_IMAGES.serviceEnterprise,
    category: 'Services',
    mimeType: 'image/jpeg',
    sizeBytes: 0,
  },
  {
    id: 'media-srv-mob',
    name: 'Mobile Engineering Preview',
    url: STITCH_IMAGES.serviceMobile,
    category: 'Services',
    mimeType: 'image/jpeg',
    sizeBytes: 0,
  },
  {
    id: 'media-srv-ai',
    name: 'AI Integration Preview',
    url: STITCH_IMAGES.serviceAi,
    category: 'Services',
    mimeType: 'image/jpeg',
    sizeBytes: 0,
  },
];

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: 'post-event-driven-oms',
    title: 'Designing Idempotent Order Ingestion Pipelines for Multi-Warehouse OMS',
    slug: 'idempotent-order-ingestion-oms',
    excerpt:
      'How deterministic state transitions and atomic ledger reservations prevent inventory drift under flash-sale load.',
    content:
      'Modern commerce platforms ingest orders simultaneously from storefronts, marketplaces, and B2B EDI webhooks. Without strict idempotency keys and atomic inventory locks, duplicate webhook deliveries cause stock drift and fulfillment exceptions. At LakNexus, SmartOMS enforces request-level deduplication paired with transactional stock allocation tables.',
    category: 'Architecture',
    coverImage: STITCH_IMAGES.deliverable1,
    authorName: 'LakNexus Architecture Team',
    status: 'published',
  },
  {
    id: 'post-client-wasm-pdf',
    title: 'Zero-Server-Upload Document Manipulation with WebAssembly',
    slug: 'zero-upload-pdf-webassembly',
    excerpt:
      'Why NexiPDF processes sensitive legal and financial PDFs strictly inside isolated browser memory.',
    content:
      'Moving document transformations from remote servers into client-side WebAssembly sandboxes eliminates transit exposure and server storage liability while delivering near-native throughput.',
    category: 'Security & WASM',
    coverImage: STITCH_IMAGES.deliverable2,
    authorName: 'LakNexus Labs',
    status: 'published',
  },
];
