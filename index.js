(() => {
  'use strict';

  const SUPABASE_URL = 'https://nxmrdvivltobtdfanojc.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_8oxUZfPdEsNaRd8ipIh1jw_0LyUtnfu';
  window.AUTHOSCA = { SUPABASE_URL, SUPABASE_KEY };

  const sb = window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      })
    : null;

  window.AUTHOSCA.sb = sb;

  const AuthoscaCard = (() => {
    const W = 1004;
    const H = 638;
    const COLORS = {
      light: { bg: '#f3f2f0', big: '#414443', small: '#1b1f1e', side: '#e7e5e2', base: '#cecbcb', edge: '#1b1f1e', line: '#3c4140', dash: '#3c4140', text: '#f3f2f0', mark: '#1b1f1e', tile: '#f3f2f0', code: '#1b1f1e' },
      dark: { bg: '#101211', big: '#ebebeb', small: '#cecbcb', side: '#242827', base: '#2d3231', edge: '#cecbcb', line: '#cecbcb', dash: '#a19e9d', text: '#101211', mark: '#ebebeb', tile: '#ebebeb', code: '#101211' },
    };
    const LOGO = 'M394.7 373.1l5.5 10.3 6.1 9 6.3 7.8 7.2 7.5 5.8 5.2 6 4.9 11.3 7.5 11.9 6.1 8.8 3.5 8.1 2.7 15 3.2 7.2 0.9 15.5 0.4 5.5-0.3 8.5-1 17.9-4 5.8-2 10-4.1 9.3-4.9 4.8-2.9 7.1-4.8 7.1-5.8 4.4-4 7.6-7.9 4.5-5.3 6-8.3 7.9-13.9 0.1-1.3-5.7-12-1.1-0.8-47.5 0.1-1.2-0.5-0.6-2.6-1.2-2.1-1.5-1.9-2.7-2.4-5.3-3.2-6.9-3-10.1-2.8-13-2.1-10.7-0.6-6.6 0-9.4 0.5-7.5 1-11 2.2-8.1 2.7-7.2 3.5-3.8 2.6-3.4 3.7-1.1 2.3-0.4 2.1-0.8 0.6-47.5-0.1-1.3 1.4-3.4 7.9-2 3.7zM394.7 264.9l0.4 1.8 13.7 29.2 3 7.8 2.1 9.2 0.3 8.8-0.4 4.7 0.4 0.3 8.4-3.4 14.2-4.2 8-1.9 16.9-3 14.9-1.9 18.1-1.1 20.9 0 15.3 0.9 9.7 1 24.8 4.1 7.9 1.9 13.9 4.1 9.4 3.6 0.3-0.7-0.6-5 0.1-5.5 0.8-6 1.7-6.8 2-4.9 15-31.2-0.2-1.8-6.9-12.1-4.9-7-5.5-6.9-3.6-4-8.5-8.2-7-5.8-8-5.6-12.4-6.9-9.7-4.2-5.8-2-15.2-4-10.8-1.5-7.3-0.5-10 0-6 0.4-7.4 0.8-9.6 1.9-10.3 2.9-5.7 2-9.5 4.1-10.9 6-9.9 6.8-6.9 5.6-11.2 11.2-5.6 6.9-5.8 8.3z';
    const NAME = 'M794.4 499.2l-3.8-0.1-1.7 0.3-1.3 0.8-1.4 1.4-0.3 0.8-0.5 0.4-0.6-0.6 0.1-2.5-0.5-0.6-5.8 0-0.4 0.2-0.1 26.1 0.2 0.4 6.5 0 0.1-13 0.5-3.1 0.8-1.9 2.2-2 2-0.5 0.9 0 1.5 0.5 0.9 0 0.5-0.4 1-5.1-0.1-0.7zM636.7 499.2l-0.4 0.5 0.1 17.7 0.7 3.8 1.2 2.4 1.3 1.1 1.8 1.1 4.4 0.8 3.3-0.8 1.5-0.7 1.8-1.8 0.7-1.1 0.5-0.3 0.5 0.5-0.2 2.9 0.3 0.5 5.7 0.1 0.7-0.2 0-26.4-0.7-0.2-5.6 0-0.6 0.3 0 13.9-0.6 3.5-1 1.9-1.5 1.1-3.2 0.9-2.6-1-0.9-1-0.5-1.6 0-17.5-0.7-0.5zM748.3 503.3l0.1 0.6 1 1.5 1.8 2 0.7-0.1 3.3-2.4 2.9-0.8 1.7-0.2 1.5 0.4 1.3 0.6 0.6 0.9 0 1.8-1.3 1.3-2.5 0.9-3.8 0.5-2.8 0.9-2.2 1.2-2.2 2-0.8 3.2 0.1 2.5 0.5 2.1 2.1 2.5 1.4 1 3.7 0.9 2.4-0.2 2.6-0.7 2.3-1.9 0.7-1.2 0.4 0 1.9 2.2 1.9 1 4 0.1 1.1-0.2 0.7-0.5 0.3-1.3-0.6-3.2-0.4-0.4-1.4 0-0.5-0.2-0.9-1.2-0.1-13.2-1-3.3-1.7-2.1-1.9-1.1-4.8-0.8-3.8 0.3-2.8 0.7-3.5 1.9zM762.9 512.9l0.5 0.7-0.2 4-1 1.8-2 1.7-3.6 0.1-0.5-0.3-1.2-1.1-0.5-1.6 0-1 0.7-1.6 0.7-0.7 1.8-0.7 2.5-0.5 1.8-0.8zM732.8 498.4l-4.1 0.8-2 0.9-1.8 1.1-1.6 1.5-2 2.9-0.9 2.5-0.3 2.8 0 3.5 0.2 2.7 0.8 1.3 0.1 0.9 2 3 1.5 1.5 3.1 1.9 2 0.6 4.1 0.3 4.3-0.8 2.1-1.1 3.3-3.3 0.8-2 0-0.7-0.2-0.4-1.3-0.5-2.5-1.6-0.8-0.1-0.5 0.3-1 2-2.2 1.8-1.7 0.5-1.1 0-2.9-0.8-1.8-1.6-1.2-3.4-0.3-3.3 0.3-2.2 1.1-2.6 1.9-1.7 2.6-0.8 1.3 0 2.5 0.8 2.5 2.7 0.6 0.1 3.4-2.2 0.8-0.9 0.2-0.5-1.3-2.1-2.4-2.1-2.2-0.9zM670.9 493.3l-1 0.4-0.6 0.9 0.1 3.8-0.7 0.7-2.9 0-0.6 0.5 0 4 0.2 0.7 0.4 0.3 2.8 0 0.6 0.5 0.2 0.6-0.1 11.2 0.8 4.4 1.3 2.5 1 1 1.7 1 3.7 0.8 2.8 0 2.3-0.8 1.8-1 0.2-0.5-1.5-4.4-1-0.3-1.1 0.6-2.6 0.1-1-0.4-1.1-1.5-0.3-1.2 0-11.9 0.5-0.6 6.8-0.1 0.3-0.7 0-4.5-0.3-0.3-6.9-0.2-0.5-0.6 0.1-5-0.6-0.7-2 0.5zM611.2 490.2l-0.9 1.4-0.4 1.7-1.7 4.4-0.1 1.1-0.7 1.1-8.7 25.7 0.6 0.3 6.5-0.1 1.9-4.7 0.5-2.2 1.1-1 12.4 0 1 0.8 0.6 2.5 0.8 1.5 0.2 1.5 0.9 1.6 7.1 0 0.1-0.6-0.5-0.8-0.2-1.5-1.6-4-0.5-2.1-0.5-0.7-1.3-4.4-0.7-1.5-0.3-1.4-0.7-1.5-0.3-1.4-0.7-1.5-0.4-1.7-0.6-1.1-0.4-1.8-0.6-1.1-0.4-1.8-0.6-1.1-1.7-5.2-0.7-0.5zM615.4 497.7l0.7 0.5 1.1 4.2 1.9 5.2 0.2 1.5 0.9 1.8 0 0.7-0.5 0.5-8.4 0-0.6-0.7 4-12.1 0.1-1zM823.6 487.2l-6.3-0.1-0.5 0.5 0 14.2-0.7 0-1.8-1.6-2-1.1-1.9-0.5-2.1-0.2-3.6 0.8-2 0.9-2.5 2.3-0.9 1.4-1.1 2.8-0.9 6.1 0.4 3.7 0.6 2.7 0.9 2 1.2 1.8 2.2 2 1.2 0.8 2.6 0.7 3.9 0 3-1 2.9-2.7 0.4 0 0.3 0.5-0.1 2.2 0.5 0.5 5.9 0 0.5-0.2 0.1-38.1zM810.2 504.3l3.2 0.6 1.7 1.5 1.1 2 0.7 3.9-0.3 3-0.5 1.8-0.8 1.3-1.6 1.5-2.8 0.8-3.1-0.6-1.7-1.4-1.2-2.4-0.3-3.2 0.2-4 1.3-2.8 1.7-1.4zM689.9 487.2l-0.3 0.4 0 37.8 0.7 0.5 5.6 0 0.7-0.3 0-14 0.2-2.7 1.3-2.5 1.6-1.3 2.6-0.8 1 0 2.1 0.6 1.7 2.3 0.1 18.4 0.5 0.3 6.1-0.1 0.4-0.5-0.1-17-0.4-3.6-1.3-2.8-1.1-1.3-2.2-1.4-4.7-0.8-3.6 0.8-2.1 1.4-1 1.3-0.6 0.2-0.5-0.7 0.1-13.7-0.8-0.6z';
    const SUB = 'M808.6 546.1l-0.5 0.7 0 0.5 0.3 0.5 0.5 0 1.5-1 1.9-0.2 1.1 0.2 0.5 0.4 0.2 1.2-0.7 0.7-1.1 0.3-1.2 0-2.2 0.9-1 1-0.3 0.9 0 1.1 0.8 1.9 1.4 0.7 2.3 0 1.8-0.8 0.7 0 1.1 0.8 1.4-0.1 0.2-0.6-1.2-1-0.3-0.6 0-6.2-0.4-1-1-1-1.1-0.3-2.4 0-1.3 0.3zM813.9 550.8l0.3 0.5 0 1-0.3 0.9-0.5 0.6-1.5 0.8-0.7 0.1-0.8-0.3-1-0.8-0.1-1.2 0.9-1 1-0.3 1.2-0.2 0.8-0.3zM799.9 545.2l-1.7 1-1.3 1.6-0.6 2.4 0.3 1.9 0.8 2 1.8 1.6 0.5 0.2 3.5-0.1 1.1-0.6 1.3-1.5 0-0.5-0.7-0.5-0.5 0-1 1.2-1.2 0.5-1.4-0.1-1.4-0.5-1.1-1.6-0.2-1.3 0.1-1.6 0.9-1.7 0.8-0.7 1.8-0.3 1.9 0.5 0.5 0.6 0.5 0.2 0.7-0.3 0-0.7-0.6-0.8-1.5-0.9zM787.9 545.3l-1 0.9-0.6 1.2 0 0.9 0.6 1.3 0.8 0.7 1 0.5 0.7 0 1.9 0.5 1.1 1 0.2 0.6-0.3 0.7-1.1 0.8-2.4-0.1-1.6-1.1-0.9 0.2-0.1 1 1.5 1.3 0.9 0.2 2.7 0 1-0.2 0.9-0.5 0.7-0.9 0.3-0.9 0-1.2-0.3-0.8-1.8-1.3-1.4-0.3-2.1-1-0.5-0.6 0-0.9 0.3-0.4 1.7-0.6 0.7 0 1.5 0.9 0.8 0 0.5-0.3 0.1-0.6-1.4-1-1-0.2-2.6 0zM777.1 545.3l-1.5 0.9-1.4 1.9-0.3 2.1 0.3 2.7 0.9 1.4 1.6 1.5 4.5 0 1.7-1.6 0.9-1.6 0.1-3.5-0.2-1-1.4-1.9-1.7-1-2.8-0.1zM777.6 546.8l2.7 0 1.1 0.9 0.7 1 0 3.6-0.7 1-1.1 0.9-2.7 0-0.8-0.5-0.9-1.1-0.2-1.5 0.2-2.7 0.7-0.8zM741.7 545.2l-0.4 0.4 0.1 7.7 0.8 1.5 1.6 1.1 2.4 0 1.4-0.7 0.7 0 0.9 0.7 0.7-0.1 0.3-0.2-0.1-10.3-0.4-0.2-0.6 0-0.7 0.5 0.2 4.8-0.3 2-0.4 1-1.6 1.2-1.1 0.1-0.9-0.4-1-1.1-0.2-0.8 0-7-0.4-0.3zM720.3 545.1l-0.9 0-0.3 0.2-0.8 1.5-0.4 1.5-0.7 1.4-0.4 1.5-1 1.5-0.4 0-0.3-0.4-0.3-1.4-0.5-0.7-1.7-4.8-0.7-0.3-0.7 0-0.5 0.3 4.1 10.4-0.7 1.9-0.5 0.5-2.9 0.4-0.4 0.5 0.3 0.7 3.2 0 1.3-1 0.7-1 1-2.4 0.3-1.1 0.6-1 0.4-1.5 0.7-1.4 0.4-1.5 0.5-0.7 0.4-1.5 0.6-0.9 0-0.4zM672.9 545.1l-1.8 1-1.2 1.2-0.7 2 0 2.9 1 2 1.4 1.4 0.8 0.3 3.8 0 1.7-1.2 0.3-0.6-0.3-0.9-0.7 0-0.8 0.7-1.1 0.5-2.6-0.2-0.6-0.4-0.9-1-0.1-1.1 0.5-0.5 6.5 0 0.6-0.8-0.1-1.6-0.9-2.2-1.5-1.3-0.8-0.2zM670.9 549.1l1.3-2 1.5-0.8 0.7 0 1 0.4 0.9 0.9 0.6 1.2 0 0.8-0.6 0.5-4.7 0-0.7-0.5zM667.2 545.1l-2.1 0.1-1.5 1-0.9-1.1-0.6 0-0.5 0.3 0 10.2 0.5 0.3 0.7 0 0.5-0.5 0-5.8 0.6-2 0.5-0.5 1-0.4 2-0.1 0.4-0.8-0.1-0.4zM652.8 545.2l-1.5 0.9-1 1-0.4 0.7-0.6 2.6 0.3 2 1 1.9 1.7 1.5 4.4 0 1.6-1.4 0.1-0.8-0.3-0.4-0.8 0-0.6 0.7-1.3 0.5-2.3-0.2-0.7-0.3-0.6-0.6-0.5-1 0-0.6 0.4-0.4 6.7-0.1 0.5-1-0.3-2.4-0.8-1.4-1.6-1.2zM651.2 549.2l0.7-1.6 0.7-0.7 1.2-0.6 1.4 0.1 1.5 1.3 0.5 1.2-0.1 0.8-0.7 0.4-4 0-0.7-0.2zM633.6 545.3l-0.2 0.4 0.5 1.1 1.3 6 1 3 1.5 0.1 0.6-0.5 0.5-1.3 0.3-1.7 0.6-1.5 0.2-2 0.5-0.7 0.7 0.6 0.2 1.3 0.6 1.5 0.3 1.6 0.9 2.4 0.3 0.3 1.3 0 0.7-0.5 0.7-3.2 0.7-2.3 0.3-2 0.7-1.8 0-0.7-0.2-0.2-0.9-0.1-0.6 0.5-0.2 1.3-0.7 2.5-0.3 2.3-0.5 1.1-0.7-0.5-0.5-1-0.5-2.6-0.8-1.8-0.1-1.3-0.7-0.5-1.2 0.1-0.5 0.6-0.5 2.5-0.7 2.1-0.3 1.9-0.3 0.8-0.3 0-0.4-0.5-0.5-1.3-0.5-2-0.1-1.5-0.7-2.5-0.4-0.2-0.8 0zM624.8 545.2l-2 1.2-0.9 1.3-0.3 0.9-0.3 1.6 0.3 2.2 1 1.9 1.5 1.4 0.6 0.2 3.6 0 0.9-0.5 1.7-2 0.7-2.2-0.3-2.6-1-1.9-1.9-1.4-1-0.2zM625.7 546.7l1.6 0 1 0.4 0.8 0.7 0.5 1.1 0.1 2.5-0.3 1-0.3 0.8-0.8 0.7-1 0.4-1.7 0-1-0.4-0.7-0.6-0.6-1.2-0.1-2.5 0.2-1 1.2-1.5zM755.2 542.6l-0.6 0.8 0 1.2-1.9 0.8 0.2 0.7 1.3 0.3 0.4 0.7 0 6.2 0.5 1.5 1 1 2.8 0.1 0.9-0.6 0-0.9-0.2-0.2-1.2 0.2-1.1-0.1-0.7-0.6-0.3-0.5-0.1-5.8 0.1-0.7 0.3-0.3 2.5-0.1 0.6-0.4 0.1-0.5-0.4-0.3-2 0-1-0.3-0.2-0.4-0.1-1.6-0.3-0.2zM732.4 542.1l-0.5 0.3-0.6 1.3-0.4 1.6-0.7 1.5-0.3 1.4-0.7 1.5-0.4 1.6-0.4 0.5-0.6 2.3-0.6 1 0 0.5 0.4 0.3 1 0 0.5-0.5 1-2.7 0.3-0.4 4.9-0.1 1.1 0.7 0.7 1.4 0.1 1 0.7 0.6 0.9 0 0.4-0.2 0-0.6-1.1-2.7-0.4-1.6-0.8-1.5-0.2-1.4-0.5-0.7-0.4-1.6-0.7-1.5-0.3-1.4-0.2-0.4-0.7-0.2zM733.6 544.4l0.3 0.5 0.4 2.2 0.8 1.5 0.5 2-1 0.5-3.2 0-0.6-0.5 0-0.4 1-2.1 0.6-2.4 0.5-0.9zM617.3 542.3l-1.2-0.2-5.7 0-0.5 0.3 0 13.2 0.4 0.3 0.9 0 0.6-0.6-0.1-4.1 0.4-0.8 0.6-0.2 3.5 0.1 0.9-0.2 0.8-0.5 1.7-1.9 0.2-0.5-0.1-2.4-0.9-1.5zM611.9 543.9l0.5-0.3 2.7 0 1.7 0.5 1.1 1.3-0.1 2-1.2 1.2-1 0.3-3.2 0.2-0.7-0.5 0-4.2zM762.6 541.2l-0.4 0.5 0.1 13.9 0.5 0.3 0.8 0 0.3-0.3 0-5.4 0.3-1.6 0.7-1.3 1.7-0.6 1.6 0 1.1 0.9 0.3 0.8 0 7.2 0.5 0.3 1-0.1 0.2-0.4 0-6.2-0.2-1.8-0.4-1-1.3-1.1-0.8-0.2-1.9 0-1 0.3-1 0.9-0.4 0-0.4-0.5 0-4.4-0.3-0.3zM699.6 541.1l-0.5 0.5 0 13.8 0.5 0.5 0.7 0 1.3-1 1.1 0.9 3.4 0.1 1.8-1.6 0.8-1.2 0.2-1.3 0-2.5-0.3-1.6-0.8-1.4-1.6-1.1-3.1 0-0.4 0.1-1 1-0.5 0-0.4-0.5 0-4.4-0.5-0.3zM703.4 546.7l1.5 0 0.9 0.4 1 1.1 0.4 1.4 0 2-0.5 1.7-1.1 1-1 0.4-0.9 0-1.1-0.4-1.2-1-0.5-1-0.1-2.6 0.3-1.3 1-1.2zM690.1 541.1l-0.8 0-0.4 0.3 0 4.4-0.2 0.4-0.5 0-0.8-0.6-1.2-0.5-2.4 0.1-1.2 0.7-1.5 1.9-0.4 1.9 0 1.7 0.4 1.8 1.3 2 1.2 0.7 2.7 0 0.9-0.2 0.9-0.6 0.5 0 0.7 0.8 0.8 0 0.6-0.5 0-13.8zM684.7 546.7l1.6 0 1.1 0.4 1.2 1.5 0.3 1.5-0.2 2.1-0.6 1.4-0.4 0.3-1.6 0.8-1 0-1.7-0.8-0.5-0.6-0.5-2.1 0-1.4 0.4-1.5 1-1.2z';

    function qr(text) {
      if (!text || typeof window.qrcode !== 'function') return null;
      const code = window.qrcode(0, 'L');
      code.addData(text, 'Alphanumeric');
      code.make();
      const n = code.getModuleCount();
      let d = '';
      for (let r = 0; r < n; r++)
        for (let c = 0; c < n; c++)
          if (code.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
      return { d, n };
    }

    const rect = (x, y, w, h, fill, more) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (more || '') + '/>';
    const line = (c, width) => ' stroke="' + c + '" stroke-width="' + width + '"';
    const path = (d, fill, more) => '<path d="' + d + '" fill="' + fill + '" fill-rule="evenodd"' + (more || '') + '/>';
    const frame = (c, body) => '<clipPath id="cardClip"><rect width="' + W + '" height="' + H + '" rx="37"/></clipPath><g clip-path="url(#cardClip)">' +
      rect(0, 0, W, H, c.bg) + rect(1, 1, W - 2, H - 2, 'none', ' rx="36"' + line(c.edge, 2)) + body + '</g>';

    function front(c, text) {
      const code = qr(text);
      const size = code && 215 / (code.n + 4);
      return frame(c,
        '<circle cx="738.6" cy="497.3" r="348.6" fill="' + c.big + '"/><circle cx="358.3" cy="573.6" r="169.1" fill="' + c.small + '"/>' +
        rect(1, 1, 318, 318, c.bg, line(c.edge, 2)) +
        rect(1, 1, 58, 270.7, c.side, line(c.line, 2)) +
        rect(1, 271.7, 318, 47.3, c.base, line(c.line, 2)) +
        rect(70, 22, 238, 238.3, 'none', line(c.dash, 2) + ' stroke-dasharray="6 8.7"') +
        rect(81.7, 34.3, 215, 214.7, code ? c.tile : c.bg, line(c.line, 2)) +
        (code ? path(code.d, c.code, ' shape-rendering="crispEdges" transform="translate(' + (81.7 + size * 2) + ' ' + (34.3 + size * 2) + ') scale(' + size + ')"') : '') +
        path(NAME, c.text) + path(SUB, c.text) + path(LOGO, c.text, ' transform="translate(693.0 395.0) scale(0.3879)"'));
    }

    const back = (c) => frame(c, path(LOGO, c.mark));
    const svg = (body, w, h) => '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + body + '</svg>';
    const faces = (theme, text) => {
      const c = COLORS[theme] || COLORS.dark;
      return [svg(front(c, text), W, H), svg(back(c).replace(/cardClip/g, 'backClip'), W, H)];
    };

    async function save(theme, text) {
      const canvas = document.createElement('canvas');
      canvas.width = W * 2;
      canvas.height = (H * 2 + 40) * 2;
      const ctx = canvas.getContext('2d');
      const images = await Promise.all(faces(theme, text).map(async (markup) => {
        const img = new Image();
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup);
        await img.decode();
        return img;
      }));
      images.forEach((img, i) => ctx.drawImage(img, 0, i * (H + 40) * 2, W * 2, H * 2));
      const blob = await new Promise((done) => canvas.toBlob(done, 'image/png'));
      if (!blob) throw new Error('export');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'authcard-' + theme + '.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    return { qr, faces, save };
  })();

  const body = document.body;
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const reduceMotion = () => document.documentElement.dataset.motion === 'off' || window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const legal = { terms: '/T&C', policies: '/R&P', copyrights: '/C&L' };
  if (legal[location.hash.slice(1)]) location.replace(legal[location.hash.slice(1)]);

  const providerBtns = document.querySelectorAll('[data-provider]');
    const logoutBtn = $('logoutBtn');
  const toggle = $('cardToggle');

  let user = null;
  let timer = null;
  let cardId = null;
  let cardActive = false;
  let profile = null;
  let oauthAvatar = null;

  const POLL_MS = 4000;

  const root = document.documentElement;
  const MIN_SPLASH = 400;
  const MAX_SPLASH = 6000;
  const showSplash = () => root.classList.add('splash-on');
  const hideSplash = () => root.classList.remove('splash-on');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const displayName = () => {
    const m = user.user_metadata || {};
    return (profile && profile.nickname) || m.full_name || m.name || m.user_name || (user.email || '').split('@')[0] || 'Friend';
  };
  const greeting = () => {
    const h = new Date().getHours();
    return h >= 5 && h < 12 ? 'Good morning' : h >= 12 && h < 18 ? 'Good afternoon' : 'Good evening';
  };

  async function call(action, extra) {
    if (!sb) return { error: 'offline' };
    const { data, error } = await sb.functions.invoke('authosca', { body: { action, ...extra } });
    if (error) {
      let msg = error.message;
      try {
        const j = await error.context.json();
        if (j && j.error) msg = j.error;
      } catch (_) {}
      return { error: msg };
    }
    return data || {};
  }

  const OPT = {
    sex: [['male', 'Male'], ['female', 'Female'], ['intersex', 'Intersex']],
    pronouns: [['he/him', 'He / Him'], ['she/her', 'She / Her'], ['they/them', 'They / Them'], ['other', 'Other']],
    gender: [['man', 'Man'], ['woman', 'Woman'], ['non-binary', 'Non-binary'], ['transgender', 'Transgender'], ['other', 'Other']],
    religion: [['none', 'No religion'], ['christianity', 'Christianity'], ['islam', 'Islam'], ['hinduism', 'Hinduism'], ['buddhism', 'Buddhism'], ['judaism', 'Judaism'], ['sikhism', 'Sikhism'], ['folk', 'Folk / Traditional'], ['other', 'Other']],
  };
  const LANGS = [
    ['en', 'English'], ['fil', 'Filipino'], ['es', 'Spanish'], ['fr', 'French'], ['de', 'German'], ['it', 'Italian'],
    ['pt', 'Portuguese'], ['ru', 'Russian'], ['zh', 'Chinese'], ['ja', 'Japanese'], ['ko', 'Korean'], ['ar', 'Arabic'],
    ['hi', 'Hindi'], ['bn', 'Bengali'], ['id', 'Indonesian'], ['ms', 'Malay'], ['th', 'Thai'], ['vi', 'Vietnamese'],
    ['tr', 'Turkish'], ['nl', 'Dutch'], ['pl', 'Polish'], ['uk', 'Ukrainian'], ['sv', 'Swedish'], ['he', 'Hebrew'],
    ['ur', 'Urdu'], ['sw', 'Swahili'],
  ];
  const MAX_LANGS = 5;
  const MIN_AGE = 13;
  const NICK_MAX = 8;

  const FORM = [
    { k: 'nickname', label: 'Nickname', q: 'What should we call you?', type: 'text', max: NICK_MAX },
    { k: 'legal_name', label: 'Legal name', q: 'What is your legal name?', type: 'text', max: 80 },
    { k: 'birthday', label: 'Birthday', q: 'When is your birthday?', type: 'date' },
    { k: 'pronouns', label: 'Pronouns', q: 'Which pronouns do you use?', type: 'select', opts: OPT.pronouns },
    { k: 'gender', label: 'Gender', q: 'What is your gender?', type: 'select', opts: OPT.gender },
    { k: 'sex', label: 'Sex', q: 'What is your sex?', type: 'select', opts: OPT.sex },
    { k: 'religion', label: 'Religion', q: 'What is your religion?', type: 'select', opts: OPT.religion },
    { k: 'languages', label: 'Languages', q: 'Which languages do you speak?', type: 'langs' },
    { k: 'avatar_url', label: 'Photo', q: 'Add your photo', type: 'photo' },
    { k: 'cover_url', label: 'Cover', q: 'Add your cover', type: 'photo' },
    { k: 'bio', label: 'Bio', q: 'Describe yourself in a line', type: 'bio', max: 120 },
    { k: 'home_address', label: 'Home', q: 'Where do you live?', type: 'address', max: 120 },
    { k: 'work_address', label: 'Work', q: 'Where do you work?', type: 'address', max: 120 },
  ];
  const GROUPS = [
    ['About you', ['nickname', 'legal_name', 'birthday', 'pronouns', 'gender', 'sex', 'religion', 'languages']],
    ['Profile', ['avatar_url', 'cover_url', 'bio']],
    ['Addresses', ['home_address', 'work_address']],
  ];
  const KEYS = FORM.map((f) => f.k);

  const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} .'\u2019-]*$/u;
  const ADDR_RE = /^[\p{L}\p{M}\p{N} ,.#'\u2019\/-]+$/u;
  const LINKISH = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|me|ly|co|ph|xyz|app|dev|gg|tv)\b)/i;

  const strip = (v) => String(v).normalize('NFC')
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, ' ')
    .replace(/\s+/g, ' ').trim();
  const clen = (s) => Array.from(s).length;

  function ageOf(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const t = new Date();
    let a = t.getFullYear() - y;
    if (t.getMonth() + 1 < m || (t.getMonth() + 1 === m && t.getDate() < d)) a--;
    return a;
  }

  function vText(v, label, max, re) {
    if (v == null || v === '') return null;
    if (typeof v !== 'string') throw new Error(label + ' must be text.');
    const s = strip(v);
    if (!s) return null;
    if (clen(s) > max) throw new Error(label + ' is too long (max ' + max + ').');
    if (re && !re.test(s)) throw new Error(label + ' has characters that are not allowed.');
    return s;
  }
  function vOne(v, list, label) {
    if (v == null || v === '') return null;
    if (typeof v !== 'string' || !list.some((o) => o[0] === v)) throw new Error('Invalid ' + label + '.');
    return v;
  }
  function vUrl(v, label) {
    const s = vText(v, label, 300);
    if (!s) return null;
    let u;
    try { u = new URL(s); } catch (_) { throw new Error(label + ' must be a valid link.'); }
    if (u.protocol !== 'https:' || u.username || u.password || !u.hostname.includes('.') ||
        /^(localhost|127\.|10\.|192\.168\.|169\.254\.)/i.test(u.hostname)) throw new Error(label + ' must be a public https link.');
    return u.toString();
  }
  function vBirthday(v) {
    if (v == null || v === '') return null;
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new Error('Birthday must be a date.');
    const dt = new Date(v + 'T00:00:00Z');
    if (isNaN(dt.getTime()) || dt.toISOString().slice(0, 10) !== v) throw new Error('Birthday is not a real date.');
    const a = ageOf(v);
    if (a < MIN_AGE) throw new Error('You must be at least ' + MIN_AGE + ' years old.');
    if (a > 120) throw new Error('Birthday is not valid.');
    return v;
  }
  function vLangs(v) {
    if (v == null) return [];
    if (!Array.isArray(v)) throw new Error('Languages must be a list.');
    const out = [...new Set(v)];
    if (out.length > MAX_LANGS) throw new Error('Pick up to ' + MAX_LANGS + ' languages.');
    out.forEach((l) => { if (typeof l !== 'string' || !LANGS.some((o) => o[0] === l)) throw new Error('Invalid language.'); });
    return out;
  }
  function vBio(v) {
    const s = vText(v, 'Bio', 120);
    if (!s) return null;
    if (/[<>]/.test(s)) throw new Error("Bio can't contain < or >.");
    if (LINKISH.test(s)) throw new Error("Bio can't contain links.");
    return s;
  }

  function sanitize(p) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) throw new Error('Profile must be an object.');
    Object.keys(p).forEach((k) => { if (!KEYS.includes(k)) throw new Error('Unknown field: ' + String(k).slice(0, 30)); });
    const g = (k) => (Object.prototype.hasOwnProperty.call(p, k) ? p[k] : null);
    return {
      legal_name: vText(g('legal_name'), 'Legal name', 80, NAME_RE),
      nickname: vText(g('nickname'), 'Nickname', NICK_MAX, NAME_RE),
      birthday: vBirthday(g('birthday')),
      sex: vOne(g('sex'), OPT.sex, 'sex'),
      pronouns: vOne(g('pronouns'), OPT.pronouns, 'pronouns'),
      gender: vOne(g('gender'), OPT.gender, 'gender'),
      religion: vOne(g('religion'), OPT.religion, 'religion'),
      home_address: vText(g('home_address'), 'Home address', 120, ADDR_RE),
      work_address: vText(g('work_address'), 'Work address', 120, ADDR_RE),
      languages: vLangs(g('languages')),
      avatar_url: vUrl(g('avatar_url'), 'Photo link'),
      cover_url: vUrl(g('cover_url'), 'Cover link'),
      bio: vBio(g('bio')),
    };
  }

  function sanitizeKeeping(next, saved) {
    const kept = next.nickname === saved.nickname && clen(saved.nickname || '') > NICK_MAX;
    const clean = sanitize(kept ? { ...next, nickname: null } : next);
    if (kept) clean.nickname = saved.nickname;
    return clean;
  }

  const MAX_IMPORT_BYTES = 16 * 1024;
  const UNSAFE = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g;
  const BLOCKED = {
    nickname: /[^\p{L}\p{M}\s.'\u2019-]/gu,
    legal_name: /[^\p{L}\p{M}\s.'\u2019-]/gu,
    home_address: /[^\p{L}\p{M}\p{N}\s,.#'\u2019\/-]/gu,
    work_address: /[^\p{L}\p{M}\p{N}\s,.#'\u2019\/-]/gu,
    bio: /[<>]/g,
  };

  function guard(input, k) {
    if (!BLOCKED[k]) return;
    const clean = (s) => s.replace(UNSAFE, ' ').replace(BLOCKED[k], '');
    const max = { nickname: NICK_MAX, legal_name: 80 }[k];
    let kept = input.value;
    const run = (e) => {
      if (max && ((input.value && !NAME_RE.test(input.value)) || (clen(input.value) > max && clen(input.value) >= clen(kept)))) {
        input.value = kept;
        input.blur();
        input.focus({ preventScroll: true });
        return;
      }
      kept = input.value;
      if (e.isComposing) return;
      const next = clean(input.value);
      if (next === input.value) return;
      const at = input.selectionStart;
      const pos = at === null ? null : clean(input.value.slice(0, at)).length;
      input.value = next;
      kept = next;
      if (pos !== null) input.setSelectionRange(pos, pos);
    };
    input.addEventListener('input', run);
    input.addEventListener('compositionend', run);
  }

  const askView = $('askView');
  const askBody = $('askBody');
  const askSave = $('askSave');
  const askMsg = $('askMsg');
  const rows = {};
  let field = null;
  let readValue = null;
  let saving = false;
  let loadFailed = false;
  let addressSubmit = null;
  let clearExtra = null;
  const pendingPhotos = {};
  let photoQueue = Promise.resolve();

  const note = (node, text) => {
    node.textContent = text || '';
    node.hidden = !text;
  };
  const refade = (node) => {
    node.style.animation = 'none';
    void node.offsetWidth;
    node.style.animation = '';
  };
  let toastTimer = null;
  const toast = (text) => {
    if (!text) return;
    const box = $('toast');
    box.textContent = text;
    box.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove('show'), 1000);
  };
  const byKey = (k) => FORM.find((f) => f.k === k);
  const current = (k) => (k === 'languages' ? profile[k] || [] : profile[k] || '');
  const nameIn = (list, v) => (list.find((o) => o[0] === v) || [v, v])[1];

  function buildList() {
    GROUPS.forEach(([title, keys]) => {
      const grp = el('div', 'grp');
      keys.forEach((k) => {
        const btn = el('button', 'row');
        btn.type = 'button';
        const val = el('span', 'row-val');
        btn.append(el('span', null, byKey(k).label), val);
        btn.addEventListener('click', () => {
          pushSheet({ sheet: 'edit', field: k });
          showField(k);
        });
        rows[k] = { btn, val };
        grp.appendChild(btn);
      });
      grp.setAttribute('role', 'group');
      grp.setAttribute('aria-label', title);
      $('infoGroups').appendChild(grp);
    });
  }

  const ALL_CODES = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ');
  const CITIZEN_CODES = 'AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PS PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VN VU WS XK YE ZA ZM ZW'.split(' ');
  const GEO = 'https://cdn.jsdelivr.net/npm/country-state-city@3.2.1/lib/assets/';
  const regionNames = window.Intl && Intl.DisplayNames ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
  const countryName = (code) => (regionNames && regionNames.of(code)) || code;
  const flag = (code) => String.fromCodePoint(...Array.from(code, (c) => 127397 + c.charCodeAt(0)));
  const fold = (s) => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const countryOpts = (codes) => codes
    .map((c) => ({ value: c, text: countryName(c), label: flag(c) + '  ' + countryName(c) }))
    .sort((a, b) => a.text.localeCompare(b.text));
  let account = null;
  let viewSeq = 0;
  const geoCache = {};

  async function accountCall(action, extra) {
    if (!sb) return { error: 'offline' };
    const { data, error } = await sb.functions.invoke('authosca-account', { body: { action, ...extra } });
    if (error) {
      let msg = "Couldn't reach the server. Try again.";
      try {
        const j = await error.context.json();
        if (j && j.error) msg = j.error;
      } catch (_) {}
      return { error: msg };
    }
    return data || {};
  }

  const prints = (() => {
    const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
    const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
    const RECOG = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15';
    const SIZE = 480;
    const NEEDED = 8;
    const BANGS_LIMIT = 10;
    const MAX_MISSES = 4;
    const BLINK_MS = 6000;
    const FACE_GAP = 0.5;
    const BLINK_GAP = 0.55;
    const NAMES = { finger: 'Fingerprint', face: 'Faceprint' };
    const STEPS = {
      finger: ['Register your fingerprint', 'Verify it again', 'Save'],
      face: ['Scan your face', 'Scan again to confirm', 'Save'],
    };

    const video = $('scanVideo');
    const view = $('scanView');
    const tip = $('scanTip');
    const ui = {};
    ['finger', 'face'].forEach((k) => {
      ui[k] = { msg: $(k + 'Msg'), main: $(k + 'Main'), remove: $(k + 'Delete'), list: $(k + 'Steps'), action: null };
    });

    const work = document.createElement('canvas');
    work.width = work.height = SIZE;
    const workCtx = work.getContext('2d', { willReadFrequently: true });
    const small = document.createElement('canvas');
    small.width = small.height = 96;
    const smallCtx = small.getContext('2d', { willReadFrequently: true });

    let api = null;
    let saved = null;
    let twoStep = {};
    let viewing = {};
    const flipped = {};
    let pass = null;
    let source = video;
    let checking = 0;
    let finish = null;
    let target = null;
    let live = [];
    let abort = null;
    let owner = 0;
    let session = 0;
    let stream = null;
    let loop = null;
    let landmarker = null;
    let detector = null;
    let library = null;
    let recognizer = null;
    let faceapi = null;
    const shots = [0, 1, 2].map(() => {
      const c = document.createElement('canvas');
      c.width = c.height = SIZE;
      return c;
    });
    let samples = [];
    let previous = null;
    let covered = 0;
    let misses = 0;
    const loading = new Set();
    let first = null;
    let result = null;
    let options = null;
    let credentialId = null;
    let busy = false;

    const say = (text) => { if (tip.textContent !== text) tip.textContent = text; };
    const fail = (kind, text) => note(ui[kind].msg, text);
    const request = (action, extra) => api(action, extra).catch(() => ({ error: 'offline' }));
    const reason = (d, text) => (d.error && d.error !== 'offline' ? d.error : text);

    function paintRows() {
      ['finger', 'face'].forEach((k) => {
        $(k + 'Btn').disabled = !saved;
        const toggle = $(k + 'Switch');
        toggle.disabled = !saved;
        toggle.setAttribute('aria-checked', String(k in flipped ? flipped[k] : !!twoStep[k]));
        toggle.toggleAttribute('data-loading', loading.has(k));
        toggle.setAttribute('aria-busy', String(loading.has(k)));
      });
      const row = $('identityBtn');
      const val = row.querySelector('.row-val');
      const done = saved ? ['finger', 'face'].filter((k) => saved[k]).length : 0;
      row.disabled = !saved;
      val.textContent = saved ? (done === 2 ? 'Verified' : done === 1 ? '1 of 2' : 'Verify') : saved === false ? 'Unavailable' : '';
      val.classList.toggle('empty', !done);
    }

    function take(d) {
      if (!d.prints) return false;
      saved = d.prints;
      twoStep = d.twoStep || {};
      paintRows();
      if (twoStep.face) loadScanner().catch(() => {});
      return true;
    }

    async function refresh() {
      if (!api) return;
      const at = owner;
      const d = await request('list');
      if (at !== owner) return;
      if (take(d)) return;
      if (!saved) saved = false;
      paintRows();
    }

    function stopCamera() {
      clearTimeout(loop);
      loop = null;
      if (stream) stream.getTracks().forEach((t) => t.stop());
      stream = null;
      video.srcObject = null;
      previous = null;
      samples = [];
      covered = 0;
      misses = 0;
    }

    function stop() {
      session++;
      stopCamera();
      first = null;
      result = null;
      options = null;
      credentialId = null;
    }

    function reset() {
      owner++;
      cancelCheck();
      stop();
      saved = null;
      twoStep = {};
      viewing = {};
      delete flipped.finger;
      delete flipped.face;
      loading.clear();
      pass = null;
      busy = false;
      paintRows();
    }

    function paintSteps(kind, at, still) {
      const list = ui[kind].list;
      if (!list.firstChild) {
        list.append(...STEPS[kind].concat('Complete').map((text, i) => {
          const item = el('li', 'step' + (i === 3 ? ' total' : ''));
          item.append(el('span', 'step-n', i === 3 ? '\u2713' : String(i + 1)), el('span', null, text));
          return item;
        }));
      }
      list.classList.toggle('still', !!still);
      list.classList.toggle('complete', at === 3);
      [...list.children].forEach((item, i) => {
        if (i === 3) {
          item.setAttribute('aria-hidden', String(at !== 3));
          return;
        }
        item.classList.toggle('done', i < at);
        item.setAttribute('aria-hidden', String(at === 3));
        if (i === at) item.setAttribute('aria-current', 'step');
        else item.removeAttribute('aria-current');
        item.firstChild.textContent = i < at ? '\u2713' : String(i + 1);
      });
    }

    function setButtons(kind, label, run, trash) {
      const { main, remove } = ui[kind];
      main.textContent = label;
      main.hidden = !label;
      main.disabled = false;
      ui[kind].action = run;
      remove.hidden = !trash;
      remove.disabled = false;
    }

    function lock(kind) {
      busy = true;
      ui[kind].main.disabled = ui[kind].remove.disabled = true;
      fail(kind, '');
    }

    function unlock(kind) {
      ui[kind].main.disabled = ui[kind].remove.disabled = false;
    }

    async function store(kind, extra) {
      if (busy) return;
      lock(kind);
      const at = session;
      const who = owner;
      const d = await request('set', { kind, ...extra });
      if (who !== owner) return;
      busy = false;
      take(d);
      if (at !== session) return;
      if (d.prints) {
        if (kind === 'face') faceSaved();
        else fingerSaved();
        return;
      }
      unlock(kind);
      fail(kind, reason(d, "Couldn't save. Try again."));
    }

    async function erase(kind) {
      if (busy) return;
      const restart = kind === 'face' ? showFace : showFinger;
      if (ui[kind].remove.dataset.discard) {
        restart();
        return;
      }
      if (!await allow(kind)) return;
      if (!window.confirm('Delete your ' + NAMES[kind] + '?')) return;
      lock(kind);
      const at = session;
      const who = owner;
      const d = await request('delete', { kind });
      if (who !== owner) return;
      busy = false;
      take(d);
      if (at !== session) return;
      if (d.prints) restart();
      else {
        unlock(kind);
        fail(kind, reason(d, "Couldn't delete. Try again."));
      }
    }

    const b64 = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const bytes = (text) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    const descriptors = (list) => (list || []).map((c) => ({ ...c, id: bytes(c.id) }));

    function fingerButtons(step, label, run, discard, still) {
      paintSteps('finger', step, still);
      ui.finger.remove.dataset.discard = discard ? '1' : '';
      setButtons('finger', label, run, discard || !!(saved && saved.finger));
    }

    async function redoFinger() {
      if (await allow('finger')) showFingerStart();
    }

    function fingerSaved(still) {
      paintSteps('finger', 3, still);
      ui.finger.remove.dataset.discard = '';
      setButtons('finger', 'Redo', redoFinger, true);
    }

    async function prepareFinger() {
      const at = session;
      fingerButtons(0, 'Start', null, false);
      ui.finger.main.disabled = true;
      const d = await request('options', { kind: 'finger' });
      if (at !== session) return;
      if (!d.options) {
        fingerButtons(0, 'Try again', showFingerStart, false);
        fail('finger', reason(d, "Couldn't reach the server. Try again."));
        return;
      }
      options = d.options;
      fingerButtons(0, 'Start', register, false);
    }

    async function showFingerStart() {
      stop();
      fail('finger', '');
      const at = session;
      const supported = window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(() => false);
      if (at !== session) return;
      if (!supported) {
        fingerButtons(0, '', null, false);
        fail('finger', 'This device or browser has no fingerprint or screen lock support.');
        return;
      }
      prepareFinger();
    }

    function showFinger() {
      stop();
      fail('finger', '');
      if (saved && saved.finger) fingerSaved(true);
      else showFingerStart();
    }

    async function register() {
      if (busy || !options) return;
      lock('finger');
      const at = session;
      let credential = null;
      try {
        const o = options;
        credential = await navigator.credentials.create({
          publicKey: { ...o, challenge: bytes(o.challenge), user: { ...o.user, id: bytes(o.user.id) }, excludeCredentials: descriptors(o.excludeCredentials) },
        });
      } catch (_) {}
      busy = false;
      if (at !== session) return;
      if (!credential) {
        unlock('finger');
        return;
      }
      lock('finger');
      const r = credential.response;
      const d = await request('register', {
        kind: 'finger',
        value: {
          id: credential.id,
          rawId: b64(credential.rawId),
          type: credential.type,
          clientExtensionResults: credential.getClientExtensionResults(),
          response: { clientDataJSON: b64(r.clientDataJSON), attestationObject: b64(r.attestationObject), transports: r.getTransports ? r.getTransports() : [] },
        },
      });
      busy = false;
      if (at !== session) return;
      if (!d.options) {
        await showFingerStart();
        fail('finger', reason(d, "Couldn't register. Try again."));
        return;
      }
      options = d.options;
      credentialId = credential.id;
      fingerButtons(1, 'Verify', verify, true);
    }

    async function verify() {
      if (busy || !options) return;
      lock('finger');
      const at = session;
      let credential = null;
      try {
        credential = await navigator.credentials.get({
          publicKey: { ...options, challenge: bytes(options.challenge), allowCredentials: descriptors(options.allowCredentials) },
        });
      } catch (_) {}
      busy = false;
      if (at !== session) return;
      if (!credential) {
        unlock('finger');
        return;
      }
      lock('finger');
      const r = credential.response;
      const d = await request('verify', {
        kind: 'finger',
        value: {
          id: credential.id,
          rawId: b64(credential.rawId),
          type: credential.type,
          clientExtensionResults: credential.getClientExtensionResults(),
          response: {
            clientDataJSON: b64(r.clientDataJSON),
            authenticatorData: b64(r.authenticatorData),
            signature: b64(r.signature),
            userHandle: r.userHandle ? b64(r.userHandle) : undefined,
          },
        },
      });
      busy = false;
      if (at !== session) return;
      if (!d.verified) {
        unlock('finger');
        fail('finger', reason(d, 'Not verified. Try again.'));
        return;
      }
      fingerButtons(2, 'Save', () => store('finger', {}), true);
    }

    function faceButtons(step, label, run, discard, live, still) {
      paintSteps('face', step, still);
      view.hidden = !live;
      ui.face.remove.dataset.discard = discard ? '1' : '';
      setButtons('face', label, run, discard || (!live && !!(saved && saved.face)));
    }

    async function redoFace() {
      if (await allow('face')) start();
    }

    function faceSaved(still) {
      first = null;
      result = null;
      say('');
      faceButtons(3, 'Redo', redoFace, false, false, still);
    }

    function showFace() {
      stop();
      fail('face', '');
      say('');
      if (saved && saved.face) faceSaved(true);
      else faceButtons(0, 'Start scan', start, false);
    }

    function loadLibrary() {
      if (!library) {
        library = import(CDN + '/vision_bundle.mjs').catch((err) => {
          library = null;
          throw err;
        });
      }
      return library;
    }

    function loadLandmarker() {
      if (!landmarker) {
        landmarker = loadLibrary().then(async (lib) => {
          const files = await lib.FilesetResolver.forVisionTasks(CDN + '/wasm');
          return lib.FaceLandmarker.createFromOptions(files, {
            baseOptions: { modelAssetPath: MODEL },
            runningMode: 'IMAGE',
            numFaces: 2,
          });
        }).then((made) => {
          detector = made;
          return made;
        }).catch((err) => {
          landmarker = null;
          throw err;
        });
      }
      return landmarker;
    }

    function loadRecognizer() {
      if (!recognizer) {
        recognizer = import(RECOG + '/dist/face-api.esm.js').then(async (lib) => {
          await Promise.all([lib.nets.tinyFaceDetector, lib.nets.faceLandmark68Net, lib.nets.faceRecognitionNet].map((net) => net.loadFromUri(RECOG + '/model')));
          faceapi = lib;
          await describe(shots[0]);
        }).catch((err) => {
          recognizer = null;
          throw err;
        });
      }
      return recognizer;
    }

    const loadScanner = () => Promise.all([loadLandmarker(), loadRecognizer()]);

    async function describe(canvas) {
      for (const inputSize of [416, 320, 224]) {
        const found = await faceapi
          .detectSingleFace(canvas, new faceapi.TinyFaceDetectorOptions({ inputSize, scoreThreshold: 0.3 }))
          .withFaceLandmarks()
          .withFaceDescriptor();
        if (found) return Array.from(found.descriptor);
      }
      return null;
    }

    const gap = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));

    function keepShot() {
      const n = samples.length - 1;
      if (n % 3 === 0 && n / 3 < shots.length) shots[n / 3].getContext('2d').drawImage(work, 0, 0);
    }

    async function makeTemplate(list) {
      const data = buildFace(list);
      const found = [];
      for (const shot of shots) {
        const d = await describe(shot);
        if (d) found.push(d);
      }
      if (found.length < 2) return null;
      data.desc = found[0].map((_, i) => Math.round((found.reduce((s, d) => s + d[i], 0) / found.length) * 1e5) / 1e5);
      return data;
    }

    function restartFace(step, message = '') {
      stopCamera();
      say('');
      faceButtons(step, 'Try again', step ? confirmScan : start, !!step);
      fail('face', message);
    }

    function start() {
      stop();
      scan(0);
    }

    function confirmScan() {
      session++;
      stopCamera();
      scan(1);
    }

    async function scan(step) {
      const at = session;
      fail('face', '');
      faceButtons(step, '', null, false, true);
      say('Starting camera');
      let media;
      try {
        media = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: 'user' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        });
      } catch (err) {
        if (at === session) restartFace(step, err && err.name === 'NotAllowedError' ? 'Allow camera access to scan.' : 'No camera available.');
        return;
      }
      if (at !== session) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = media;
      video.srcObject = media;
      try {
        await video.play();
        say('Loading scanner');
        await loadScanner();
      } catch (_) {
        if (at === session) restartFace(step, "Scanner didn't load. Check your connection.");
        return;
      }
      if (at === session) tick(at, step);
    }

    function grab() {
      const w = source.videoWidth;
      const h = source.videoHeight;
      if (!w || !h) return false;
      const s = Math.min(w, h);
      workCtx.drawImage(source, (w - s) / 2, (h - s) / 2, s, s, 0, 0, SIZE, SIZE);
      smallCtx.drawImage(work, 0, 0, 96, 96);
      return true;
    }

    function measure() {
      const px = smallCtx.getImageData(0, 0, 96, 96).data;
      const gray = new Float32Array(96 * 96);
      const rx = 0.34;
      const ry = 0.43;
      let light = 0;
      let glare = 0;
      let count = 0;
      let motion = 0;
      for (let i = 0; i < gray.length; i++) {
        const r = px[i * 4];
        const g = px[i * 4 + 1];
        const b = px[i * 4 + 2];
        const y = 0.299 * r + 0.587 * g + 0.114 * b;
        gray[i] = y;
        const dx = ((i % 96) / 96 - 0.5) / rx;
        const dy = (Math.floor(i / 96) / 96 - 0.5) / ry;
        if (dx * dx + dy * dy > 1) continue;
        count++;
        light += y;
        if (y > 248) glare++;
        if (previous) motion += Math.abs(y - previous[i]);
      }
      const moved = previous ? motion / count : 99;
      previous = gray;
      return { light: light / count, glare: glare / count, moved };
    }

    function patch(point) {
      const size = 12;
      const at = (v) => Math.max(0, Math.min(SIZE - size, Math.round(v * SIZE - size / 2)));
      const px = workCtx.getImageData(at(point.x), at(point.y), size, size).data;
      let r = 0;
      let g = 0;
      let b = 0;
      let sum = 0;
      let squares = 0;
      for (let i = 0; i < px.length; i += 4) {
        const y = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
        r += px[i];
        g += px[i + 1];
        b += px[i + 2];
        sum += y;
        squares += y * y;
      }
      const n = size * size;
      const total = r + g + b || 1;
      return { light: sum / n, rough: Math.sqrt(Math.max(0, squares / n - (sum / n) ** 2)), red: r / total, green: g / total };
    }

    function hairOnForehead(p, left, right) {
      const light = (left.light + right.light) / 2;
      const red = (left.red + right.red) / 2;
      const green = (left.green + right.green) / 2;
      const rough = Math.max(left.rough, right.rough);
      return [151, 108, 337, 69, 299].map((i) => patch(p[i])).filter((q) =>
        q.light < light * 0.62 || q.rough > rough + 18 || Math.hypot(q.red - red, q.green - green) > 0.06
      ).length >= 2;
    }

    const span = (p, a, b) => Math.hypot(p[a].x - p[b].x, p[a].y - p[b].y);
    const eyeOpen = (p) => (span(p, 159, 145) / span(p, 33, 133) + span(p, 386, 374) / span(p, 362, 263)) / 2;
    const tall = (p) => span(p, 10, 152) / span(p, 234, 454);
    const points = (p) => p.slice(0, 478).map((q) => [q.x, q.y, q.z]);

    async function blinked(at, template, open, shape) {
      sivSay('Hold still');
      await wait(200 + Math.random() * 400);
      if (at !== checking) return false;
      sivSay('Blink now');
      sivIcon('face').setAttribute('data-blink', '');
      const until = Date.now() + BLINK_MS;
      let ready = false;
      let shut = false;
      let reopened = false;
      let tries = 0;
      let lost = 0;
      while (at === checking && (reopened ? tries < 4 : Date.now() < until)) {
        if (grab()) {
          const faces = detector.detect(work).faceLandmarks;
          if (faces.length > 1 || (!faces.length && ++lost > 5)) return false;
          if (!faces.length) {
            await wait(40);
            continue;
          }
          lost = 0;
          const p = faces[0];
          const eyes = eyeOpen(p);
          if (Math.abs(tall(p) / shape - 1) < 0.14) {
            if (!ready) ready = eyes > open * 0.72;
            else if (!shut) shut = eyes < open * 0.74;
            else if (eyes > open * 0.78) reopened = true;
          }
          if (reopened) {
            tries++;
            const now = await describe(work);
            if (now && gap(template.desc, now) <= BLINK_GAP) return at === checking;
          }
        }
        await wait(16);
      }
      return false;
    }

    function checkFace(stats) {
      const faces = detector.detect(work).faceLandmarks;
      if (!faces.length) return { tip: stats.light < 45 ? 'Move to light area' : 'Show your face' };
      if (faces.length > 1) return { tip: 'One face only' };
      const p = faces[0];
      if (stats.light < 50) return { tip: 'Move to light area' };
      if (stats.light > 230 || stats.glare > 0.2) return { tip: 'Too bright' };
      const width = Math.hypot(p[454].x - p[234].x, p[454].y - p[234].y);
      if (width < 0.36) return { tip: 'Move closer' };
      if (width > 0.82) return { tip: 'Move back' };
      if (Math.abs((p[234].x + p[454].x) / 2 - 0.5) > 0.2 || Math.abs((p[10].y + p[152].y) / 2 - 0.5) > 0.22) return { tip: 'Center your face' };
      const turn = (p[1].x - p[234].x) / (p[454].x - p[234].x);
      const nod = (p[1].y - p[10].y) / (p[152].y - p[10].y);
      if (turn > 0.76) return { tip: 'Turn slightly right' };
      if (turn < 0.24) return { tip: 'Turn slightly left' };
      if (nod < 0.3) return { tip: 'Lower your chin' };
      if (nod > 0.84) return { tip: 'Raise your chin' };
      const roll = Math.atan2(p[263].y - p[33].y, p[263].x - p[33].x);
      if (Math.abs(roll) > 0.6) return { tip: 'Keep your head level' };
      const gap = (a, b) => Math.hypot(p[a].x - p[b].x, p[a].y - p[b].y);
      if (eyeOpen(p) < 0.08) return { tip: 'Open your eyes' };
      if (gap(13, 14) / gap(61, 291) > 0.35) return { tip: 'Close your mouth' };
      const left = patch(p[50]);
      const right = patch(p[280]);
      if (Math.abs(turn - 0.5) < 0.12 && Math.min(left.light, right.light) < Math.max(left.light, right.light) * 0.4) return { tip: 'Light your face evenly' };
      if (covered < BANGS_LIMIT && hairOnForehead(p, left, right)) {
        covered++;
        return { tip: 'Move your bangs up' };
      }
      if (stats.moved > 16) return { tip: 'Hold still' };
      return { sample: points(p), eyes: eyeOpen(p), shape: tall(p) };
    }

    function upright(face) {
      const minus = (a, b) => a.map((v, i) => v - b[i]);
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const unit = (a) => a.map((v) => v / (Math.hypot(...a) || 1));
      const side = minus(face[454], face[234]);
      const x = unit(side);
      const down = minus(face[152], face[10]);
      const y = unit(minus(down, x.map((v) => v * dot(down, x))));
      const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
      const mid = [0, 1, 2].map((a) => face.reduce((s, p) => s + p[a], 0) / face.length);
      const width = Math.hypot(...side) || 1;
      return face.map((p) => {
        const d = minus(p, mid);
        return [dot(d, x) / width, dot(d, y) / width, dot(d, z) / width];
      });
    }

    function buildFace(list) {
      const faces = list.map(upright);
      const points = [];
      for (let i = 0; i < 478; i++) {
        for (let a = 0; a < 3; a++) points.push(Math.round((faces.reduce((s, f) => s + f[i][a], 0) / faces.length) * 1000));
      }
      return { v: 1, points };
    }

    async function finishScan(step, list) {
      const at = session;
      stopCamera();
      say('Checking');
      const data = await makeTemplate(list).catch(() => null);
      if (at !== session) return;
      say('');
      if (!data) {
        restartFace(step);
        return;
      }
      if (!step) {
        first = data;
        faceButtons(1, 'Scan again', confirmScan, true);
        return;
      }
      if (gap(first.desc, data.desc) > FACE_GAP) {
        restartFace(1);
        return;
      }
      result = data;
      faceButtons(2, 'Save', () => store('face', { first, second: result }), true);
    }

    function tick(at, step) {
      if (at !== session) return;
      let check = null;
      try {
        source = video;
        if (grab()) check = checkFace(measure());
      } catch (_) {
        restartFace(step);
        return;
      }
      if (check && check.sample) {
        misses = 0;
        samples.push(check.sample);
        keepShot();
        say('Hold still ' + Math.round((samples.length / NEEDED) * 100) + '%');
        if (samples.length >= NEEDED) {
          finishScan(step, samples);
          return;
        }
      } else if (check) {
        if (++misses > MAX_MISSES) samples = [];
        say(check.tip);
      }
      loop = setTimeout(() => tick(at, step), 80);
    }

    const siv = $('siv');
    const sivVideo = $('sivVideo');
    const sivSay = (text) => { $('sivLive').textContent = text; };
    const sivIcon = (kind) => $(kind === 'face' ? 'sivFace' : 'sivFinger');

    function mark(kind, state) {
      const icon = sivIcon(kind);
      icon.dataset.state = state;
      icon.removeAttribute('data-blink');
      icon.style.setProperty('--fill', '0');
      icon.disabled = state === 'done' || state === 'busy';
    }

    function cancelCheck(ok) {
      if (!finish) return;
      checking++;
      stopCamera();
      sivVideo.srcObject = null;
      sivSay('');
      siv.classList.remove('open');
      siv.toggleAttribute('inert', true);
      const done = finish;
      finish = null;
      target = null;
      if (abort) abort.abort();
      abort = null;
      done(ok === true);
    }

    async function scanOnce(at) {
      fail('face', '');
      const ready = loadScanner();
      ready.catch(() => {});
      const media = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'user' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
      if (at !== checking) {
        media.getTracks().forEach((t) => t.stop());
        return null;
      }
      stream = media;
      sivVideo.srcObject = media;
      await sivVideo.play();
      await ready;
      const until = Date.now() + 30000;
      let eyes = [];
      let shape = 0;
      while (at === checking && Date.now() < until) {
        source = sivVideo;
        const found = grab() ? checkFace(measure()) : null;
        if (found && found.sample) {
          misses = 0;
          samples.push(found.sample);
          keepShot();
          eyes.push(found.eyes);
          shape = found.shape;
          sivSay('Hold still');
        } else if (found) {
          if (++misses > MAX_MISSES) {
            samples = [];
            eyes = [];
          }
          sivSay(found.tip);
        }
        sivIcon('face').style.setProperty('--fill', String(samples.length / NEEDED));
        if (samples.length >= NEEDED) {
          const template = await makeTemplate(samples);
          if (at !== checking) break;
          const open = eyes.sort((a, b) => a - b)[Math.floor(eyes.length / 2)];
          const passed = !!template && await blinked(at, template, open, shape);
          sivIcon('face').removeAttribute('data-blink');
          if (passed) return template;
          samples = [];
          eyes = [];
          if (at !== checking) break;
          sivSay('Let\u2019s try that again');
          mark('face', 'error');
          await wait(900);
          if (at !== checking) break;
          mark('face', 'busy');
        }
        await wait(80);
      }
      return null;
    }

    async function assert(options, signal) {
      const credential = await navigator.credentials.get({
        signal,
        publicKey: { ...options, challenge: bytes(options.challenge), allowCredentials: descriptors(options.allowCredentials) },
      });
      const r = credential.response;
      return {
        id: credential.id,
        rawId: b64(credential.rawId),
        type: credential.type,
        clientExtensionResults: credential.getClientExtensionResults(),
        response: {
          clientDataJSON: b64(r.clientDataJSON),
          authenticatorData: b64(r.authenticatorData),
          signature: b64(r.signature),
          userHandle: r.userHandle ? b64(r.userHandle) : undefined,
        },
      };
    }

    const only = (kind) => ['finger', 'face'].forEach((k) => { sivIcon(k).hidden = k !== kind; });

    async function check(purpose, kind) {
      if (finish) return false;
      const who = owner;
      viewing = {};
      const at = ++checking;
      const done = new Promise((resolve) => { finish = resolve; });
      const expected = kind || (twoStep.finger ? 'finger' : 'face');
      only(expected);
      mark(expected, 'busy');
      siv.classList.add('open');
      siv.toggleAttribute('inert', false);
      const d = await request('check_start', { purpose, kind });
      if (at !== checking) return false;
      if (who !== owner || !d.needs || !d.needs.length) {
        cancelCheck();
        return who === owner && d.needs ? d : false;
      }
      const left = new Set(d.needs);
      let working = false;
      const run = async (k) => {
        if (working || at !== checking || !left.has(k)) return;
        working = true;
        only(k);
        sivSay('');
        mark(k, 'busy');
        let ok = false;
        try {
          const value = k === 'finger' ? await assert(d.options, (abort = new AbortController()).signal) : await scanOnce(at);
          if (!value && at === checking) sivSay('Not verified. Tap the icon to try again.');
          if (value && at === checking) {
            const reply = await request('check_' + k, { value });
            ok = !!reply.passed;
            if (!ok) sivSay(reason(reply, 'Verification failed.'));
          }
        } catch (_) {
          if (at === checking) sivSay('Not verified. Tap the icon to try again.');
        }
        working = false;
        if (at !== checking) return;
        if (k === 'face') stopCamera();
        mark(k, ok ? 'done' : 'error');
        if (!ok) return;
        left.delete(k);
        setTimeout(() => {
          if (at !== checking) return;
          if (left.size) run([...left][0]);
          else cancelCheck(true);
        }, 250);
      };
      sivIcon('finger').onclick = () => run('finger');
      sivIcon('face').onclick = () => run('face');
      run(d.needs[0]);
      return (await done) ? d : false;
    }

    const allowed = (kind) => !twoStep[kind] || viewing[kind] > Date.now();

    async function allow(kind) {
      if (allowed(kind)) return true;
      const d = await check('view', kind);
      if (!d) return false;
      if (d.needs.length) viewing[kind] = Date.now() + d.ttl - 5000;
      return true;
    }

    async function open(kind) {
      if (!saved || finish) return false;
      delete viewing[kind];
      return allow(kind);
    }

    async function approve(id) {
      if (!saved) await refresh();
      if (!twoStep.finger && !twoStep.face) return true;
      if (pass && pass.until > Date.now() && pass.ids.includes(id)) return true;
      if (!live.includes(id)) return false;
      target = id;
      const d = await check('approve');
      if (!d) return false;
      if (d.needs.length) pass = { ids: d.ids, until: Date.now() + d.ttl - 5000 };
      return true;
    }

    async function flip(kind) {
      if (kind in flipped || finish || !saved) return;
      if (!saved[kind]) {
        $(kind + 'Btn').click();
        return;
      }
      const who = owner;
      const on = !twoStep[kind];
      flipped[kind] = on;
      if (!on) loading.add(kind);
      paintRows();
      const d = on || await check('off', kind) ? await request('two_step', { kind, on }) : {};
      if (who !== owner) return;
      delete flipped[kind];
      loading.delete(kind);
      pass = null;
      if (!take(d)) paintRows();
    }

    ['finger', 'face'].forEach((k) => {
      ui[k].main.addEventListener('click', () => { if (ui[k].action) ui[k].action(); });
      ui[k].remove.addEventListener('click', () => erase(k));
      $(k + 'Switch').addEventListener('click', () => flip(k));
    });
    siv.addEventListener('click', (e) => { if (e.target === siv) cancelCheck(); });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden || !stream) return;
      if (finish) cancelCheck();
      else showFace();
    });

    return {
      init: (fn) => { api = fn; },
      refresh,
      reset,
      showFinger,
      showFace,
      leave: () => {
        viewing = {};
        stop();
      },
      open,
      allowed,
      approve,
      has: (kind) => !!(saved && saved[kind]),
      known: () => !!saved,
      secured: () => !!(twoStep.finger || twoStep.face),
      confirm: async (kind) => {
        if (finish) return false;
        delete viewing[kind];
        const d = await check('view', kind);
        return !!d && d.needs.includes(kind);
      },
      gate: async () => {
        if (!saved) await refresh();
        const kind = ['finger', 'face'].find((k) => twoStep[k]);
        if (!kind) return true;
        if (finish) return false;
        delete viewing[kind];
        return allow(kind);
      },
      keep: (ids) => {
        live = ids;
        if (target && !ids.includes(target)) cancelCheck();
      },
      cancel: () => {
        if (!finish) return false;
        cancelCheck();
        return true;
      },
    };
  })();
  prints.init(async (action, extra) => {
    if (!sb) return { error: 'offline' };
    const { data, error } = await sb.functions.invoke('authosca-prints', { body: { action, ...extra } });
    if (!error) return data || {};
    let msg = 'offline';
    try {
      const j = await error.context.json();
      if (j && j.error) msg = j.error;
    } catch (_) {}
    return { error: msg };
  });

  function paintAccount() {
    const email = user && user.email;
    $('emailVal').textContent = email ? 'Saved' : 'Not shared';
    $('emailVal').classList.toggle('empty', !email);
    $('emailBtn').disabled = !profile || !email;
    ['phone', 'citizenship'].forEach((k) => {
      const { btn, val } = rows[k];
      const value = account && account[k];
      const text = value ? 'Saved' : '';
      btn.disabled = !profile || !account;
      val.textContent = account ? text || 'Change' : account === false ? 'Unavailable' : '';
      val.classList.toggle('empty', !text);
    });
  }

  async function loadAccount() {
    if (!user) return;
    const scans = prints.refresh().catch(() => {});
    const uid = user.id;
    const d = await accountCall('get').catch(() => ({ error: 'offline' }));
    if (!user || user.id !== uid) return;
    if (d.account) account = d.account;
    else if (!account) account = false;
    paintAccount();
    await scans;
  }

  async function saveAccount(k, value) {
    if (saving || !user || !account) return;
    const uid = user.id;
    saving = true;
    askBody.inert = true;
    askSave.disabled = true;
    note(askMsg, '');
    const d = await accountCall('set_' + k, { value });
    saving = false;
    askBody.inert = false;
    if (!user || user.id !== uid) return;
    if (!d.account) {
      if (field === k) {
        note(askMsg, d.error || "Couldn't save. Try again.");
        askSave.disabled = false;
      }
      return;
    }
    account = d.account;
    paintList();
    $('infoLive').textContent = 'Phone saved.';
    if (field === k) goBack();
  }

  let citizenQueue = Promise.resolve();
  async function saveCitizenship(value) {
    if (!user || !account) return;
    const uid = user.id;
    const before = account.citizenship;
    account.citizenship = value;
    paintList();
    goBack();
    const job = citizenQueue.then(() => accountCall('set_citizenship', { value }));
    citizenQueue = job.catch(() => {});
    const d = await job.catch(() => ({}));
    if (!user || user.id !== uid || !account || account.citizenship !== value) return;
    if (d.account) account = d.account;
    else account.citizenship = before;
    paintList();
    if (d.account) $('infoLive').textContent = 'Citizenship saved.';
    else note($('infoMsg'), "Couldn't save citizenship. Try again.");
  }

  function picker(opts, selected, label, onPick) {
    const wrap = el('div', 'pick');
    const search = el('input', 'in');
    search.type = 'search';
    search.placeholder = 'Search';
    search.autocomplete = 'off';
    search.setAttribute('aria-label', label);
    const list = el('div', 'grp');
    const paint = () => {
      const q = fold(search.value.trim());
      const found = opts.filter((o) => fold(o.text).includes(q));
      const items = found.slice(0, 250).map((o) => {
        const b = el('button', 'row opt', o.label);
        b.type = 'button';
        b.setAttribute('aria-pressed', String(o.value === selected));
        b.addEventListener('click', () => onPick(o));
        return b;
      });
      if (found.length > 250) items.push(el('div', 'row opt', 'Type to see more'));
      list.replaceChildren(...(items.length ? items : [el('div', 'row opt', 'No match')]));
    };
    search.addEventListener('input', paint);
    search.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
    paint();
    wrap.append(search, list);
    return wrap;
  }

  function openAsk(title, hint) {
    refade(askView);
    $('askTitle').textContent = title;
    $('askHint').textContent = hint;
    $('editBody').scrollTop = 0;
    askBody.replaceChildren();
    askBody.inert = false;
    note(askMsg, '');
    askSave.hidden = true;
    askSave.disabled = true;
  }

  function showCitizenship() {
    const value = account.citizenship || '';
    openAsk('What is your citizenship?', 'Apps can ask for this.');
    const opts = [{ value: '', text: 'Prefer not to say', label: 'Prefer not to say' }].concat(countryOpts(CITIZEN_CODES).sort((a, b) => (b.value === value) - (a.value === value)));
    askBody.append(picker(opts, value, 'Search countries', (o) => {
      if (o.value === value) goBack();
      else saveCitizenship(o.value);
    }));
    $('editSheet').querySelector('[data-close]').focus({ preventScroll: true });
  }

  function showPhone() {
    const lib = window.libphonenumber;
    const value = account.phone || '';
    openAsk('What is your phone number?', 'Apps can ask for this.');
    const saved = lib && value ? lib.parsePhoneNumberFromString(value) : null;
    if (!lib) {
      note(askMsg, 'Phone tools did not load. Reload and try again.');
      $('editSheet').querySelector('[data-close]').focus({ preventScroll: true });
      return;
    }
    const box = el('div', 'phone');
    const mark = el('span', 'phone-flag');
    mark.setAttribute('role', 'img');
    const input = el('input', 'in');
    input.type = 'tel';
    input.inputMode = 'tel';
    input.autocomplete = 'off';
    input.maxLength = 24;
    input.placeholder = '+63';
    input.setAttribute('aria-labelledby', 'askTitle');
    input.value = saved ? saved.formatInternational() : value;
    let parsed = saved;
    const check = () => {
      const typer = new lib.AsYouType();
      typer.input(input.value);
      parsed = lib.parsePhoneNumberFromString(input.value);
      const country = (parsed && parsed.country) || typer.getCountry();
      const known = ALL_CODES.includes(country);
      mark.textContent = known ? flag(country) : '';
      mark.setAttribute('aria-label', known ? countryName(country) : '');
      box.classList.toggle('has-flag', known);
      const ok = !!parsed && parsed.isValid();
      note(askMsg, input.value && !ok ? 'Enter a complete number with its country code.' : '');
      askSave.disabled = saving || (input.value ? !ok || parsed.number === value : !value);
    };
    const format = (e) => {
      const atEnd = input.selectionStart === input.value.length;
      const erasing = e && e.inputType && e.inputType.startsWith('delete');
      const clean = input.value.replace(/[^\d+ ()-]/g, '').replace(/(?!^)\+/g, '');
      const digits = clean.replace(/\D/g, '');
      if (atEnd && !erasing) input.value = digits ? new lib.AsYouType().input('+' + digits) : clean.startsWith('+') ? '+' : '';
      else input.value = digits && !clean.startsWith('+') ? '+' + clean : clean;
      check();
    };
    input.addEventListener('input', format);
    readValue = () => (!input.value ? '' : parsed && parsed.isValid() ? parsed.number : null);
    askSave.hidden = false;
    box.append(mark, input);
    askBody.append(box);
    check();
    input.focus({ preventScroll: true });
  }

  function showEmail() {
    openAsk('Your email', 'Apps can ask for this.');
    const grp = el('div', 'grp');
    grp.appendChild(el('div', 'row opt', user.email));
    askBody.appendChild(grp);
    $('editSheet').querySelector('[data-close]').focus({ preventScroll: true });
  }

  async function geo(file) {
    if (!geoCache[file]) {
      geoCache[file] = fetch(GEO + file).then((r) => {
        if (!r.ok) throw new Error('geo');
        return r.json();
      }).catch((err) => {
        delete geoCache[file];
        throw err;
      });
    }
    return geoCache[file];
  }
  const provincesOf = async (country) => (await geo('state.json'))
    .map((s) => (Array.isArray(s) ? { name: s[0], isoCode: s[1], countryCode: s[2] } : s))
    .filter((s) => s.countryCode === country)
    .map((s) => ({ value: s.isoCode, text: s.name, label: s.name }));
  const citiesOf = async (country, province) => [...new Set((await geo('city.json'))
    .map((c) => (Array.isArray(c) ? c : [c.name, c.countryCode, c.stateCode]))
    .filter((c) => c[1] === country && (!province || c[2] === province))
    .map((c) => c[0]))]
    .map((name) => ({ value: name, text: name, label: name }));

  const addressPart = (s) => strip(String(s || '').replace(/&/g, 'and').replace(BLOCKED.home_address, ' '));

  const addressMemory = {};

  function showAddress(f) {
    const slot = f.k === 'home_address' ? 'home' : 'work';
    const stored = current(f.k);
    const known = (account && account[slot]) || addressMemory[f.k];
    let noProvince = false;
    const parts = known && known.line === stored ? { ...known } : {};
    const key = f.k;

    const step = async (name) => {
      const seq = ++viewSeq;
      const alive = () => seq === viewSeq && field === key;
      const titles = { country: 'Which country?', province: 'Which province or state?', city: 'Which city?', street: 'What is the street address?' };
      openAsk(titles[name], stored ? 'Saved: ' + stored : 'Apps can ask for this.');
      clearExtra = null;

      const trail = el('div', 'chips trail');
      [['country', parts.country && flag(parts.country) + ' ' + countryName(parts.country)], ['province', parts.country && !noProvince && (parts.province || 'Choose province')], ['city', parts.country && (parts.city || 'Choose city')], ['street', parts.city && 'Street: ' + (parts.street1 || 'add')]].forEach(([to, text]) => {
        if (to === name || !text) return;
        const c = el('button', 'chip', text);
        c.type = 'button';
        c.addEventListener('click', () => step(to));
        trail.appendChild(c);
      });
      if (trail.firstChild) askBody.appendChild(trail);

      const typed = (label, max, initial, done) => {
        const input = el('input', 'in');
        input.type = 'text';
        input.placeholder = label;
        input.maxLength = max;
        input.autocomplete = 'off';
        input.setAttribute('aria-label', label);
        input.value = initial || '';
        guard(input, 'home_address');
        input.addEventListener('input', done);
        askBody.appendChild(input);
        return input;
      };

      if (name === 'country') {
        askBody.append(picker(countryOpts(ALL_CODES), parts.country, 'Search countries', (o) => {
          noProvince = noProvince && o.value === parts.country;
          if (o.value !== parts.country) Object.assign(parts, { province: '', provinceCode: '', city: '' });
          parts.country = o.value;
          step('province');
        }));
        if (stored) {
          const clear = el('button', 'link-btn', 'Remove address');
          clear.type = 'button';
          clear.addEventListener('click', () => finish(''));
          askBody.appendChild(clear);
        }
        return;
      }

      if (name === 'province' || name === 'city') {
        const wait = el('p', 'set-msg', 'Loading\u2026');
        askBody.appendChild(wait);
        let opts = null;
        try {
          opts = name === 'province' ? await provincesOf(parts.country) : await citiesOf(parts.country, parts.provinceCode);
        } catch (_) {}
        if (!alive()) return;
        wait.remove();
        if (opts && !opts.length && name === 'province') {
          noProvince = true;
          Object.assign(parts, { province: '', provinceCode: '' });
          step('city');
          return;
        }
        if (opts && opts.length) {
          askBody.appendChild(picker(opts, name === 'province' ? parts.provinceCode : parts.city, 'Search', (o) => {
            if (name === 'province') {
              if (o.value !== parts.provinceCode) parts.city = '';
              parts.provinceCode = o.value;
              parts.province = o.text;
              step('city');
            } else {
              parts.city = o.value;
              step('street');
            }
          }));
        }
        if (name === 'city' || !opts) {
          const label = name === 'province' ? 'Province or state' : opts && opts.length ? 'Not listed? Type your city' : 'City';
          const input = typed(label, 40, '', () => { next.disabled = !addressPart(input.value); });
          const next = el('button', 'btn btn-primary', 'Next');
          next.type = 'button';
          next.disabled = true;
          next.addEventListener('click', () => {
            if (name === 'province') {
              parts.province = addressPart(input.value);
              parts.provinceCode = '';
              step('city');
            } else {
              parts.city = addressPart(input.value);
              step('street');
            }
          });
          askBody.appendChild(next);
        }
        return;
      }

      let cleared = false;
      const removing = () => cleared && !!stored && !addressPart(one.value) && !addressPart(two.value);
      const line = () => [one.value, two.value, parts.city, parts.province, countryName(parts.country)].map(addressPart).filter(Boolean).join(', ');
      const check = () => { parts.street1 = one.value; parts.street2 = two.value; askSave.disabled = saving || (addressPart(one.value) ? line() === stored : !removing()); };
      clearExtra = () => {
        cleared = true;
        check();
      };
      const one = typed('Street address 1', 60, parts.street1, check);
      const two = typed('Street address 2 (optional)', 40, parts.street2, check);
      askSave.hidden = false;
      check();
      readValue = () => {
        if (removing()) return '';
        parts.street1 = addressPart(one.value);
        parts.street2 = addressPart(two.value);
        return [parts.street1, parts.street2, parts.city, parts.province, countryName(parts.country)].map(addressPart).filter(Boolean).join(', ');
      };
      one.focus({ preventScroll: true });
    };

    const finish = async (line) => {
      if (saving) return;
      if (clen(line) > 120) {
        note(askMsg, 'This address is too long. Shorten the street lines.');
        return;
      }
      if (account) {
        saving = true;
        askSave.disabled = true;
        askBody.inert = true;
        const d = await accountCall('set_address', { slot, value: line ? { ...parts, line } : null });
        saving = false;
        askBody.inert = false;
        if (field !== key) return;
        if (!d.account) {
          note(askMsg, d.error || "Couldn't save. Try again.");
          askSave.disabled = false;
          return;
        }
        account = d.account;
      }
      if (line) addressMemory[key] = { ...parts, line };
      else delete addressMemory[key];
      saveField(key, line);
    };

    addressSubmit = () => finish(readValue());
    step(parts.country ? 'street' : 'country');
    $('editSheet').querySelector('[data-close]').focus({ preventScroll: true });
  }

  function buildAccountRows() {
    const btn = el('button', 'row');
    btn.type = 'button';
    btn.disabled = true;
    const val = el('span', 'row-val');
    btn.append(el('span', null, 'Citizenship'), val);
    rows.birthday.btn.after(btn);
    rows.citizenship = { btn, val };
    rows.phone = { btn: $('phoneBtn'), val: $('phoneVal') };
    rows.email = { btn: $('emailBtn'), val: $('emailVal') };
    ['email', 'phone', 'citizenship'].forEach((k) => rows[k].btn.addEventListener('click', () => {
      pushSheet({ sheet: 'edit', field: k });
      showField(k);
    }));
  }

  function paintList() {
    FORM.forEach((f) => {
      const { btn, val } = rows[f.k];
      const text = pendingPhotos[f.k] ? 'Saving' : profile && current(f.k).length ? 'Saved' : '';
      btn.disabled = !profile;
      val.textContent = profile ? text || 'Change' : '';
      val.classList.toggle('empty', !text);
    });
    paintAccount();
    $('exportBtn').disabled = !profile || saving;
    $('importBtn').disabled = !profile || saving;
    const msg = $('infoMsg');
    msg.classList.toggle('err', loadFailed);
    note(msg, profile ? '' : loadFailed ? "Couldn't load your info. Go back and try again." : 'Loading\u2026');
  }

  function showField(k) {
    const next = k && profile ? k : null;
    const last = field;
    field = next;
    $('infoList').hidden = !!field;
    askView.hidden = !field;
    if (!field) {
      if (last) {
        $('editBody').scrollTop = 0;
        if (openName === 'edit') rows[last].btn.focus({ preventScroll: true });
        rows[last].btn.scrollIntoView({ block: 'nearest' });
      }
      return;
    }

    viewSeq++;
    addressSubmit = null;
    clearExtra = null;
    if (field === 'email') {
      showEmail();
      return;
    }
    if (field === 'phone' || field === 'citizenship') {
      if (!account) {
        showField(null);
        return;
      }
      if (field === 'phone') showPhone();
      else showCitizenship();
      return;
    }

    const f = byKey(field);
    if (f.type === 'address') {
      showAddress(f);
      return;
    }
    const start = pendingPhotos[f.k] || current(f.k);
    const hint = f.k === 'birthday' ? 'Apps can ask for this or your age.' : 'Apps can ask for this.';
    const hintNode = $('askHint');
    const setHint = (extra) => { hintNode.textContent = extra ? hint + ' ' + extra : hint; };
    const tidy = (v) => JSON.stringify(typeof v === 'string' ? strip(v) : v);
    const changed = () => { askSave.disabled = saving || tidy(readValue()) === tidy(start); };
    let focus = null;

    $('askTitle').textContent = f.q;
    $('editBody').scrollTop = 0;
    askBody.replaceChildren();
    askBody.inert = false;
    note(askMsg, '');
    setHint('');
    askSave.hidden = f.type === 'select';

    if (f.type === 'select') {
      const grp = el('div', 'grp');
      f.opts.concat([['', 'Prefer not to say']]).forEach(([v, l]) => {
        const b = el('button', 'row opt', l);
        b.type = 'button';
        b.setAttribute('aria-pressed', String(v === start));
        b.addEventListener('click', () => saveField(f.k, v));
        grp.appendChild(b);
        if (v === start) focus = b;
      });
      readValue = () => start;
      askBody.appendChild(grp);
    } else if (f.type === 'photo') {
      focus = showPhoto(f, start, changed);
    } else if (f.type === 'langs') {
      const picked = new Set(start);
      const chips = el('div', 'chips');
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', f.label);
      const paint = () => {
        [...chips.children].forEach((c) => {
          const on = picked.has(c.dataset.code);
          c.setAttribute('aria-pressed', String(on));
          c.disabled = !on && picked.size >= MAX_LANGS;
        });
        setHint(picked.size + '/' + MAX_LANGS);
      };
      readValue = () => [...picked];
      clearExtra = () => {
        picked.clear();
        paint();
        changed();
      };
      LANGS.forEach(([code, name]) => {
        const c = el('button', 'chip', name);
        c.type = 'button';
        c.dataset.code = code;
        c.addEventListener('click', () => {
          if (!picked.delete(code) && picked.size < MAX_LANGS) picked.add(code);
          paint();
          changed();
        });
        chips.appendChild(c);
      });
      paint();
      askBody.appendChild(chips);
    } else {
      const input = el(f.type === 'bio' ? 'textarea' : 'input', 'in');
      input.setAttribute('aria-labelledby', 'askTitle');
      input.autocomplete = 'off';
      input.spellcheck = f.type === 'bio';
      if (f.type !== 'bio') input.type = f.type;
      if (f.max && f.k !== 'nickname' && f.k !== 'legal_name') input.maxLength = f.max;
      if (f.type === 'date') {
        const now = new Date();
        const max = new Date(now.getFullYear() - MIN_AGE, now.getMonth(), now.getDate());
        input.min = '1900-01-01';
        input.max = max.getFullYear() + '-' + String(max.getMonth() + 1).padStart(2, '0') + '-' + String(max.getDate()).padStart(2, '0');
      }
      input.value = start;
      guard(input, f.k);
      const extra = () => {
        if (f.type === 'bio' || f.k === 'nickname') setHint(clen(input.value) + '/' + f.max);
        if (f.type === 'date') {
          try { setHint(input.value ? 'Age ' + ageOf(vBirthday(input.value)) + '.' : ''); } catch (_) { setHint(''); }
        }
      };
      readValue = () => (input.validity.badInput ? null : input.value);
      input.addEventListener('input', () => {
        note(askMsg, '');
        extra();
        changed();
      });
      extra();
      askBody.appendChild(input);
      focus = input;
    }
    changed();
    (focus || askBody.querySelector('button')).focus({ preventScroll: true });
  }

  async function cropPhoto(file, square) {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const canvas = el('canvas');
    canvas.width = square ? 512 : 1500;
    canvas.height = square ? 512 : 500;
    const zoom = el('input');
    Object.assign(zoom, { type: 'range', min: '1', max: '4', step: '0.01', value: '1' });
    zoom.setAttribute('aria-label', 'Zoom');
    const base = Math.max(canvas.width / bmp.width, canvas.height / bmp.height);
    let size = 1;
    let x = 0;
    let y = 0;
    const draw = () => {
      const w = bmp.width * base * size;
      const h = bmp.height * base * size;
      const mx = (w - canvas.width) / 2;
      const my = (h - canvas.height) / 2;
      x = Math.max(-mx, Math.min(mx, x));
      y = Math.max(-my, Math.min(my, y));
      canvas.getContext('2d').drawImage(bmp, x - mx, y - my, w, h);
    };
    const resize = (next) => {
      const to = Math.max(1, Math.min(4, next));
      x *= to / size;
      y *= to / size;
      size = to;
      zoom.value = String(to);
      draw();
    };
    const points = new Map();
    const measure = () => {
      const [a, b = a] = [...points.values()];
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
    };
    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      points.set(e.pointerId, { x: e.clientX, y: e.clientY });
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!points.has(e.pointerId)) return;
      const from = measure();
      points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const to = measure();
      const ratio = canvas.width / canvas.clientWidth;
      x += (to.x - from.x) * ratio;
      y += (to.y - from.y) * ratio;
      if (from.d && to.d) resize(size * to.d / from.d);
      else draw();
    });
    ['pointerup', 'pointercancel'].forEach((type) => canvas.addEventListener(type, (e) => points.delete(e.pointerId)));
    zoom.addEventListener('input', () => resize(Number(zoom.value)));
    draw();
    return { canvas, zoom };
  }

  function paintPhotos() {
    paintList();
    paintHeader();
  }

  async function sendPhoto(k, blob, preview, uid) {
    const bucket = sb.storage.from('photos');
    const path = crypto.randomUUID() + '.jpg';
    const { error } = await bucket.upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
    if (error) throw error;
    while (saving) await wait(100);
    if (!user || user.id !== uid || pendingPhotos[k] !== preview) {
      bucket.remove([path]);
      return;
    }
    const url = bucket.getPublicUrl(path).data.publicUrl;
    const old = profile[k];
    const all = {};
    KEYS.forEach((key) => { all[key] = profile[key]; });
    all[k] = url;
    saving = true;
    let d;
    try {
      d = await call('profile_set', { profile: sanitizeKeeping(all, profile) });
    } finally {
      saving = false;
    }
    if (!user || user.id !== uid) return;
    if (d.error) {
      bucket.remove([path]);
      throw new Error(d.error);
    }
    profile = d.profile;
    if (pendingPhotos[k] === preview) delete pendingPhotos[k];
    dropPhoto(old);
    paintPhotos();
    $('infoLive').textContent = byKey(k).label + ' saved.';
  }

  function queuePhoto(k, blob, preview) {
    const uid = user.id;
    pendingPhotos[k] = preview;
    paintPhotos();
    goBack();
    photoQueue = photoQueue.then(() => sendPhoto(k, blob, preview, uid)).catch(() => {
      if (pendingPhotos[k] !== preview) return;
      delete pendingPhotos[k];
      paintPhotos();
      note($('infoMsg'), "Couldn't save your " + byKey(k).label.toLowerCase() + '. Try again.');
    });
  }

  function dropPhoto(url) {
    const path = url && url.split('/object/public/photos/')[1];
    if (path && !Object.values(profile || {}).includes(url)) sb.storage.from('photos').remove([path]);
  }

  function showPhoto(f, start, changed) {
    let editor = null;
    let value = start;
    const box = el('div', f.k === 'cover_url' ? 'crop wide' : 'crop');
    box.hidden = true;
    const again = el('button', 'link-btn', 'Choose another');
    again.type = 'button';
    again.addEventListener('click', () => file.click());
    const tile = el('button', f.k === 'cover_url' ? 'photo wide' : 'photo');
    tile.type = 'button';
    const file = el('input');
    file.type = 'file';
    file.accept = 'image/*';
    file.hidden = true;
    const paint = (src) => {
      const img = src ? el('img') : el('span', null, 'Choose photo');
      if (src) {
        img.alt = '';
        img.referrerPolicy = 'no-referrer';
        img.src = src;
      }
      tile.replaceChildren(img);
      tile.setAttribute('aria-label', (src ? 'Change ' : 'Choose ') + f.label.toLowerCase());
    };
    tile.addEventListener('click', () => file.click());
    file.addEventListener('change', async () => {
      const picked = file.files[0];
      file.value = '';
      if (!picked) return;
      note(askMsg, '');
      try {
        const next = await cropPhoto(picked, f.k === 'avatar_url');
        if (!tile.isConnected) return;
        editor = next;
        box.replaceChildren(editor.canvas, editor.zoom, again);
        box.hidden = false;
        tile.hidden = true;
        changed();
      } catch (_) {
        note(askMsg, "Couldn't read that photo. Try another.");
      }
    });
    readValue = () => (editor ? 'new' : value);
    clearExtra = () => {
      editor = null;
      box.replaceChildren();
      box.hidden = true;
      tile.hidden = false;
      value = '';
      paint('');
      changed();
    };
    addressSubmit = async () => {
      if (saving || !user || !profile) return;
      if (!editor) {
        delete pendingPhotos[f.k];
        saveField(f.k, value);
        return;
      }
      askSave.disabled = true;
      const preview = editor.canvas.toDataURL('image/jpeg', 0.85);
      const blob = await new Promise((done) => editor.canvas.toBlob(done, 'image/jpeg', 0.85));
      if (blob && tile.isConnected) queuePhoto(f.k, blob, preview);
    };
    paint(start);
    askBody.append(tile, box, file);
    return tile;
  }

  async function saveField(k, value) {
    if (saving || !user || !profile) return;
    if (value === null) {
      note(askMsg, 'Finish the date first.');
      return;
    }
    if (JSON.stringify(value) === JSON.stringify(current(k))) {
      goBack();
      return;
    }
    let clean;
    try {
      const all = {};
      KEYS.forEach((key) => { all[key] = profile[key]; });
      all[k] = value;
      clean = sanitizeKeeping(all, profile);
    } catch (err) {
      note(askMsg, err.message);
      return;
    }
    saving = true;
    askSave.disabled = true;
    askBody.inert = true;
    note(askMsg, '');
    const uid = user.id;
    const d = await call('profile_set', { profile: clean });
    saving = false;
    askBody.inert = false;
    if (!user || user.id !== uid) return;
    if (d.error) {
      if (field === k) {
        note(askMsg, d.error);
        askSave.disabled = false;
      }
      return;
    }
    const old = profile[k];
    profile = d.profile;
    if (byKey(k).type === 'photo') dropPhoto(old);
    paintList();
    paintHeader();
    $('infoLive').textContent = byKey(k).label + ' saved.';
    if (field === k) goBack();
  }

  $('askClear').addEventListener('click', () => {
    if (saving) return;
    askBody.querySelectorAll('input.in, textarea.in').forEach((input) => {
      input.value = '';
      input.dispatchEvent(new Event('input'));
    });
    if (clearExtra) clearExtra();
  });

  askView.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!field || askSave.hidden || askSave.disabled) return;
    if (addressSubmit) addressSubmit();
    else if (field === 'phone') {
      const number = readValue();
      if (number !== null) saveAccount('phone', number);
    } else saveField(field, readValue());
  });

  async function loadProfile() {
    if (!user) return;
    const uid = user.id;
    const d = await call('profile');
    if (!user || user.id !== uid) return;
    loadFailed = !!d.error && !profile;
    if (!d.error) profile = d.profile || {};
    paintList();
    await Promise.all([paintHeader(), loadAccount()]);
  }

  let devices = null;

  function agentName(agent) {
    const pick = (list) => (list.find(([re]) => re.test(agent || '')) || [])[1];
    const app = pick([[/Edg(A|iOS)?\//, 'Edge'], [/OPR\//, 'Opera'], [/SamsungBrowser\//, 'Samsung Internet'], [/(Firefox|FxiOS)\//, 'Firefox'], [/(Chrome|CriOS)\//, 'Chrome'], [/Safari\//, 'Safari']]);
    const os = pick([[/iPad/, 'iPad'], [/iPhone/, 'iPhone'], [/Android/, 'Android'], [/Windows/, 'Windows'], [/CrOS/, 'ChromeOS'], [/Mac OS X/, 'macOS'], [/Linux/, 'Linux']]);
    return [app, os].filter(Boolean).join(' on ') || 'Unknown device';
  }

  const near = (location) => (location ? 'Near ' + location : 'Unknown');
  const openDevices = new Set();
  let deviceId = null;

  function thisDevice() {
    const a = navigator.userAgent;
    const kind = /SmartTV|SMART-TV|Tizen|Web0S|AppleTV|GoogleTV|Android TV|HbbTV|BRAVIA|CrKey|\bAFT/i.test(a) ? 'tv'
      : /iPad|Tablet/.test(a) || (/Android/.test(a) && !/Mobile/.test(a)) || (/Macintosh/.test(a) && navigator.maxTouchPoints > 1) ? 'tablet'
      : /iPhone|iPod|Mobile/.test(a) ? 'phone'
      : /Windows|Macintosh|Linux|CrOS/.test(a) ? 'desktop'
      : 'other';
    if (!deviceId) {
      try { deviceId = localStorage.getItem('authosca:device'); } catch (_) {}
      if (!deviceId) {
        deviceId = Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => x.toString(16).padStart(2, '0')).join('');
        try { localStorage.setItem('authosca:device', deviceId); } catch (_) {}
      }
    }
    return { id: deviceId, kind };
  }

  const metres = (a, b) => Math.hypot(a.lat - b.lat, (a.lon - b.lon) * Math.cos(a.lat * Math.PI / 180)) * 111320;

  const place = (() => {
    const gate = el('dialog', 'loc-gate');
    gate.setAttribute('aria-label', 'Location required');
    gate.append(el('h3', null, 'Turn on location'), el('p', 'ask-hint', "Authosca needs it to protect your account. Allow it for this site and switch on your device's location."));
    document.body.append(gate);

    let uid = null, here = null, points = [], sent = null, timer = null, busy = false, wait = 3000, run = 0, denied = false, misses = 0, first = Promise.resolve(), release = () => {}, changed = () => AuthoscaMap.update(api.list(), !!here);
    const lock = () => { if (!gate.open) gate.showModal(); };
    const unlock = () => { if (gate.open) gate.close(); };
    gate.addEventListener('cancel', (e) => e.preventDefault());
    gate.addEventListener('close', () => { if (uid && denied && !gate.open) lock(); });
    const next = (ms) => { clearTimeout(timer); timer = setTimeout(check, ms); };

    async function send() {
      const at = run;
      const spot = { lat: here.lat, lon: here.lon, at: Date.now() };
      if (sent && metres(sent, spot) < 50 && spot.at - sent.at < 60000) return;
      sent = spot;
      const { data, error } = await sb.functions.invoke('authosca-feed', { body: { view: 'location', device: thisDevice(), lat: spot.lat, lon: spot.lon } });
      if (at !== run) return;
      if (error || !data || !Array.isArray(data.points)) { sent = null; return; }
      points = data.points;
      try { localStorage.setItem('authosca:track:' + uid, JSON.stringify(points)); } catch (_) {}
      changed();
    }

    function check() {
      if (!uid || busy) return;
      if (document.hidden) return next(60000);
      if (!navigator.geolocation) { denied = true; release(); return lock(); }
      const at = run;
      const sharp = misses > 0;
      let dog = null, done = false;
      const settle = () => {
        if (done || at !== run) return false;
        done = true;
        busy = false;
        clearTimeout(dog);
        release();
        return true;
      };
      busy = true;
      dog = setTimeout(() => { if (settle()) { misses++; next(wait); } }, 25000);
      navigator.geolocation.getCurrentPosition(({ coords }) => {
        if (!settle()) return;
        misses = 0;
        denied = false;
        wait = 3000;
        here = { lat: coords.latitude, lon: coords.longitude };
        unlock();
        changed();
        send().catch(() => { sent = null; });
        next(60000);
      }, (err) => {
        if (!settle()) return;
        misses++;
        if (err.code === 1 || (err.code === 2 && misses > 1)) {
          denied = true;
          here = null;
          lock();
          changed();
        }
        next(wait);
        wait = Math.min(wait * 2, 30000);
      }, { enableHighAccuracy: sharp, timeout: sharp ? 20000 : 8000, maximumAge: 60000 });
    }

    function stop() {
      run++;
      clearTimeout(timer);
      if (uid) AuthoscaMap.reset();
      uid = here = sent = null;
      points = [];
      busy = false;
      denied = false;
      misses = 0;
      release();
      unlock();
    }

    async function start(id) {
      stop();
      uid = id;
      wait = 3000;
      first = new Promise((resolve) => { release = resolve; });
      try { points = JSON.parse(localStorage.getItem('authosca:track:' + id)) || []; } catch (_) {}
      if (!Array.isArray(points)) points = [];
      changed();
      const at = run;
      let state = null;
      try {
        const permission = await navigator.permissions.query({ name: 'geolocation' });
        state = permission.state;
        permission.onchange = () => {
          if (at !== run) return;
          denied = permission.state === 'denied';
          if (denied) { here = null; lock(); changed(); return; }
          misses = 0;
          unlock();
          check();
        };
      } catch (_) {}
      if (at !== run) return;
      if (state === 'denied') {
        denied = true;
        lock();
        release();
        return;
      }
      check();
    }

    document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });

    const api = {
      start,
      stop,
      ready: () => first,
      check: () => { sent = null; check(); },
      live: () => !!here,
      list: () => {
        const me = thisDevice().id;
        const own = here || points.find((p) => p.id === me);
        const others = points.filter((p) => p.id !== me);
        return own ? [{ ...own, id: me, own: true }, ...others] : others;
      },
    };
    return api;
  })();

  function lastSeen(time) {
    const date = new Date(time);
    if (isNaN(date)) return 'Unknown';
    const now = new Date();
    const clockTime = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    if (date.toDateString() === now.toDateString()) return clockTime;
    const day = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric' });
    return day + ', ' + clockTime;
  }

  const ICONS = {
    phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
    tablet: 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
    desktop: 'M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8 20h8M12 16v4',
    tv: 'M4 8h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM8 3l4 5 4-5',
    other: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01',
  };

  function historyItem(d) {
    const item = el('details', 'dev-item');
    item.open = openDevices.has(d.device_id);
    item.addEventListener('toggle', () => openDevices[item.open ? 'add' : 'delete'](d.device_id));
    const kind = ICONS[d.kind] ? d.kind : 'other';
    const icon = svgEl('svg', { viewBox: '0 0 24 24', width: 20, height: 20, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', role: 'img', 'aria-label': kind });
    icon.appendChild(svgEl('path', { d: ICONS[kind] }));
    const head = el('summary', 'row');
    head.append(icon, el('span', 'dev-name', agentName(d.agent)), el('span', 'dev-seen', lastSeen(d.last_seen)));
    item.appendChild(head);
    [['IP address', d.ip || 'Unknown'], ['Location', near(d.location)]].forEach(([label, text]) => {
      const row = el('div', 'row opt');
      row.append(el('span', null, label), el('span', 'row-val', text));
      item.appendChild(row);
    });
    return item;
  }

  function historyGroup(list) {
    const grp = el('div', 'grp');
    grp.setAttribute('role', 'group');
    grp.setAttribute('aria-label', 'History');
    grp.append(...(list.length ? list.map(historyItem) : [el('div', 'row opt', 'No other devices yet')]));
    return [el('h3', 'dev-title', 'History'), grp];
  }

  function deviceGroup(title, d) {
    const grp = el('div', 'grp');
    grp.setAttribute('role', 'group');
    grp.setAttribute('aria-label', title);
    [
      ['Device', agentName(d.agent)],
      ['IP address', d.ip || 'Unknown'],
      ['Location', near(d.location)],
      ['Signed in', stamp(d.signed_in_at)],
    ].forEach(([label, text]) => {
      const row = el('div', 'row opt');
      row.append(el('span', null, label), el('span', 'row-val', text));
      grp.appendChild(row);
    });
    return [el('h3', 'dev-title', title), grp];
  }

  function paintDevices(failed) {
    $('devList').replaceChildren(...(devices ? [...deviceGroup('Original', devices.first), ...deviceGroup('Current', devices.current), ...historyGroup(devices.history || [])] : []));
    note($('devMsg'), devices ? '' : failed ? "Couldn't load your devices. Go back and try again." : 'Loading\u2026');
  }

  async function loadDevices() {
    if (!sb || !user) return;
    const uid = user.id;
    const { data, error } = await sb.functions.invoke('authosca-feed', { body: { view: 'devices', device: thisDevice() } });
    if (!user || user.id !== uid) return;
    if (!error && data && data.first && data.current) devices = data;
    paintDevices(!devices);
  }

  function exportProfile() {
    if (!profile) return;
    const data = {};
    KEYS.forEach((k) => { data[k] = k === 'languages' ? profile[k] || [] : profile[k] || null; });
    const json = JSON.stringify({ app: 'authosca', version: 1, profile: data }, null, 2);
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = el('a');
    a.href = url;
    a.download = 'authosca-profile.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function parseImport(text) {
    let data;
    try { data = JSON.parse(text.replace(/^\ufeff/, '')); } catch (_) { throw new Error('That file is not valid JSON.'); }
    const isObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
    if (!isObject(data) || data.app !== 'authosca' || data.version !== 1 || !isObject(data.profile)) {
      throw new Error('That is not an Authosca export.');
    }
    const given = Object.keys(data.profile);
    if (given.some((k) => !KEYS.includes(k))) throw new Error('The file has unknown fields.');
    const all = {};
    KEYS.forEach((k) => { all[k] = given.includes(k) ? data.profile[k] : profile[k]; });
    return sanitizeKeeping(all, profile);
  }

  async function importProfile(file) {
    if (saving || !user || !profile) return;
    if (file.size > MAX_IMPORT_BYTES) return;
    const uid = user.id;
    try {
      const text = await file.text();
      if (!user || user.id !== uid || !profile) return;
      const clean = parseImport(text);
      const norm = (v) => JSON.stringify(v && v.length ? v : null);
      const changed = KEYS.filter((k) => norm(clean[k]) !== norm(profile[k]));
      if (!changed.length) return;
      const names = changed.map((k) => byKey(k).label).join(', ');
      if (!window.confirm('Import and replace these details? ' + names)) return;
      if (saving || !user || user.id !== uid) return;
      saving = true;
      paintList();
      const d = await call('profile_set', { profile: clean });
      saving = false;
      if (!user || user.id !== uid) return;
      if (d.error) {
        paintList();
        return;
      }
      profile = d.profile;
      paintList();
      paintHeader();
    } catch (err) {
      saving = false;
      if (!user || user.id !== uid) return;
      paintList();
    }
  }

  $('exportBtn').addEventListener('click', exportProfile);
  $('importBtn').addEventListener('click', () => $('importFile').click());
  $('importFile').addEventListener('change', (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (file) importProfile(file);
  });

  const sheets = { profile: $('profileSheet'), edit: $('editSheet'), identity: $('identitySheet'), finger: $('fingerSheet'), face: $('faceSheet'), devices: $('devicesSheet'), activity: $('activitySheet'), providers: $('providersSheet'), provider: $('providerSheet'), authcard: $('authcardSheet'), delegation: $('delegationSheet'), notif: $('notifSheet') };
  const PAGES = [
    ['Personalize', '<path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>'],
    ['Notifications', '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0"/>'],
    ['Protection', '<path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6z"/>'],
    ['Community', '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>'],
    ['Organization', '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M10.8 7.2 6.2 15.8M13.2 7.2l4.6 8.6M7.5 18h9"/>'],
    ['Laboratory', '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3M7.5 15h9"/>'],
  ];
  const TYPED = ['community', 'organization', 'laboratory'];
  const pageRows = {};
  const group = $('setBody').appendChild(el('div', 'set-group'));
  const extra = $('setBody').appendChild(el('div', 'set-group'));
  PAGES.forEach(([label, icon]) => {
    const key = label.toLowerCase();
    const page = sheets.authcard.cloneNode(false);
    page.append(sheets.authcard.querySelector('.set-top').cloneNode(true));
    page.id = key + 'Sheet';
    page.setAttribute('aria-label', label);
    sheets.notif.before(page);
    sheets[key] = page;
    const row = $('setAuthcard').cloneNode(true);
    row.removeAttribute('id');
    row.querySelector('.set-icon').innerHTML = icon;
    row.querySelector('span').textContent = label;
    row.addEventListener('click', () => openSheet(key));
    pageRows[key] = row;
  });
  let muted = false;
  const muteKey = () => 'authosca:muted:' + user.id;
  const notifyBtns = [];
  const paintNotify = () => notifyBtns.forEach((b) => b.setAttribute('aria-pressed', String((b.value === 'off') === muted)));
  function setNotify(on) {
    if (!user || on !== muted) return;
    muted = !on;
    try { localStorage.setItem(muteKey(), muted ? '1' : ''); } catch (_) {}
    if (on) remember('dismissed', [...notices, OFFICIAL].map(keyOf));
    paintNotify();
    paintNotes();
    if (sb) sb.rpc('log_preference', { item: 'notifications' }).then(() => {}, () => {});
  }
  (() => {
    const button = (cls, text) => {
      const b = el('button', cls, text);
      b.type = 'button';
      return b;
    };
    const group = (cls, ...kids) => {
      const box = el('div', cls);
      box.append(...kids);
      return box;
    };
    const row = (text) => {
      const b = button('row');
      b.append(el('span', null, text));
      return b;
    };
    ['On', 'Off'].forEach((text) => {
      const b = button('io-btn', text);
      b.value = text.toLowerCase();
      b.addEventListener('click', () => setNotify(b.value === 'on'));
      notifyBtns.push(b);
    });
    const toggles = group('io', ...notifyBtns);
    toggles.setAttribute('role', 'group');
    toggles.setAttribute('aria-label', 'Pop-up notifications');
    const asks = button('row opt');
    asks.id = 'requestsBtn';
    asks.append(group('', el('span', null, 'Requests'), el('span', 'siv-desc', 'See your full history of approved, denied and expired requests, including which apps asked for access with your Authcard and when.')));
    sheets.notifications.append(group('sheet-body',
      group('grp', row('Systems')),
      toggles,
      el('p', 'set-sub info-note', 'On shows announcements as pop-ups. Off keeps them quietly in your bell. Requests that need your answer still pop up.'),
      group('grp dev-link', asks, row('Rotations'), row('Providers'), row('Attempts'))
    ));
  })();
  const typeBtn = $('typeBtn');
  let accountType = null;
  function signedInWith() {
    if (!user) return '';
    try {
      const via = localStorage.getItem('authosca:via');
      if (via) return via;
    } catch (_) {}
    const latest = [...(user.identities || [])].sort((a, b) => Date.parse(b.last_sign_in_at) - Date.parse(a.last_sign_in_at))[0];
    return latest ? latest.provider : '';
  }
  function paintType() {
    const producer = accountType === 'producer';
    const github = signedInWith() === 'github';
    const shown = producer ? 'organization' : 'community';
    typeBtn.disabled = !accountType;
    $('typeTitle').textContent = producer ? 'Degrade' : 'Upgrade';
    $('typeDesc').innerHTML = producer ? 'You are currently on <em>Producer</em>, by degrading you will return to Consumer and get Community in place of Organization. Your data is kept.' : 'You are currently on <em>Consumer</em>, by upgrading you will become a Producer and get Organization in place of Community. Your data is kept.';
    typeBtn.parentElement.hidden = github;
    group.replaceChildren(...Object.keys(pageRows).filter((k) => !TYPED.includes(k) || (!github && k === shown)).map((k) => pageRows[k]));
    extra.replaceChildren(...(github ? TYPED.map((k) => pageRows[k]) : []));
    extra.hidden = !github;
  }
  function keepType(type) {
    try { localStorage.setItem('authosca:type:' + user.id, type); } catch (_) {}
  }
  async function syncType() {
    if (!sb || !user) return;
    const uid = user.id;
    const { data, error } = await sb.from('account_types').select('type').maybeSingle();
    if (error || !user || user.id !== uid) return;
    accountType = data ? data.type : 'consumer';
    keepType(accountType);
    paintType();
  }
  typeBtn.addEventListener('click', async () => {
    if (!sb || !user || !accountType) return;
    const uid = user.id;
    const next = accountType === 'producer' ? 'consumer' : 'producer';
    typeBtn.disabled = true;
    const { error } = await sb.rpc('set_account_type', { next_type: next });
    if (!user || user.id !== uid) return;
    if (error) {
      paintType();
      note($('infoMsg'), "Couldn't change your account type. Try again.");
      return;
    }
    keepType(next);
    location.reload();
  });
  const scrim = $('scrim');
  const home = $('home');
  let openName = null;
  let opener = null;
  let goingBack = false;
  const DOC = Date.now() + '-' + Math.random();
  const ownState = () => (history.state && history.state.doc === DOC ? history.state : null);
  const pushSheet = (state) => history.pushState({ ...state, doc: DOC }, '');
  const dropStaleState = () => { if (history.state && history.state.sheet && !ownState()) history.replaceState(null, ''); };
  dropStaleState();

  function goBack() {
    if (goingBack) return;
    goingBack = true;
    history.back();
  }

  function showSheet(name) {
    if (name === openName) return;
    if (!openName) opener = document.activeElement;
    const last = openName;
    openName = name;
    const about = name === 'about';
    $('about').classList.toggle('open', about);
    $('about').toggleAttribute('inert', !about);
    $('aboutShade').classList.toggle('open', about);
    $('setBody').toggleAttribute('inert', about);
    $('infoBtn').setAttribute('aria-expanded', String(about));
    if (name !== 'edit') showField(null);
    if (name === 'profile') {
      syncProviders(!last);
      syncType();
    }
    if (last === 'finger' || last === 'face') prints.leave();
    if (name === 'finger') prints.showFinger();
    else if (name === 'face') prints.showFace();
    Object.keys(sheets).forEach((k) => {
      const open = k === name || (k === 'profile' && about);
      sheets[k].classList.toggle('open', open);
      sheets[k].toggleAttribute('inert', !open);
    });
    scrim.classList.toggle('open', name === 'notif');
    home.classList.toggle('away', !!name && name !== 'notif');
    home.toggleAttribute('inert', !!name);
    if (about || (last === 'about' && name === 'profile')) {
      $('infoBtn').focus({ preventScroll: true });
    } else if (name) {
      const target = sheets[name].querySelector('[data-close]') || sheets[name];
      target.focus({ preventScroll: true });
    } else {
      if (opener) opener.focus({ preventScroll: true });
    }
  }
  function foldProviders(on, still) {
    [['provSlot', on], ['showSlot', !on]].forEach(([id, open]) => {
      $(id).classList.toggle('still', !!still);
      $(id).classList.toggle('open', open);
      $(id).toggleAttribute('inert', !open);
    });
    try { localStorage.setItem('authosca:prov:' + user.id, on ? '1' : ''); } catch (_) {}
  }
  async function syncProviders(still) {
    if (!sb || !user) return;
    const uid = user.id;
    const { data, error } = await sb.rpc('my_providers');
    if (!error && user && user.id === uid && (!openName || openName === 'profile')) foldProviders(data.length > 0, still || !openName);
  }
  function openSheet(name) {
    if (!user || goingBack || name === openName) return;
    showSheet(name);
    pushSheet({ sheet: name });
    if (name === 'profile' || name === 'notif' || name === 'delegation' || name === 'authcard') loadActivity();
    if (name === 'authcard') authcard.load();
    if (name === 'devices') loadDevices();
    if (name === 'activity') loadLog();
    if (!profile) {
      loadFailed = false;
      paintList();
      loadProfile();
    }
  }
  function closeSheet() {
    if (!openName) return;
    if (ownState()) goBack();
    else showSheet(null);
  }
  function leaveProviders() {
    const depth = ['providers', 'provider'].indexOf(openName) + 1;
    if (!depth || goingBack) return;
    if (!ownState()) return showSheet('profile');
    goingBack = true;
    history.go(-depth);
  }
  $('profileBtn').addEventListener('click', () => openSheet('profile'));
  $('notifBtn').addEventListener('click', () => openSheet('notif'));
  scrim.addEventListener('click', closeSheet);
  $('setProfile').addEventListener('click', () => openSheet('edit'));
  $('identityBtn').addEventListener('click', () => openSheet('identity'));
  $('fingerBtn').addEventListener('click', async () => { if (await prints.open('finger') && openName === 'identity') openSheet('finger'); });
  $('faceBtn').addEventListener('click', async () => { if (await prints.open('face') && openName === 'identity') openSheet('face'); });
  $('devicesBtn').addEventListener('click', () => openSheet('devices'));
  $('activityBtn').addEventListener('click', () => openSheet('activity'));
  $('delegateBtn').addEventListener('click', () => openSheet('delegation'));
  $('setProviders').addEventListener('click', () => { openSheet('providers'); if (openName === 'providers') window.showProviders(sb, () => openSheet('provider'), leaveProviders); });

(() => {
  const sheet = document.getElementById('providersSheet');
  const sub = document.getElementById('providerSheet');
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const style = el('style', null, `
    :is(#providersSheet,#providerSheet) .pv{flex:1;width:100%;max-width:440px;margin-inline:auto;padding-top:8px}
    .pv .pd-head{display:flex;align-items:center;gap:14px;margin-bottom:18px}
    .pv .pd-head .pv-logo{width:76px;height:76px;border-radius:18px;font-size:1.75rem}
    .pv .pv-logo{flex:none;display:grid;place-items:center;width:32px;height:32px;overflow:hidden;border-radius:9px;background:var(--raise);font:500 1rem var(--serif)}
    .pv .pv-logo img{width:100%;height:100%;object-fit:cover}
    .pv .pv-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .pv .pd-head div{min-width:0;overflow-wrap:anywhere}
    .pv h3{margin:0;font:500 1.7rem/1.2 var(--serif);color:var(--white)}
    .pv .pd-head p{margin:0;font-size:.8125rem;line-height:1.45}
    .pv .pd-head .pd-org{font-size:.875rem;font-weight:600}
    .pv .pd-desc{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:6;overflow:hidden;min-height:6.2em;margin:0 0 24px;font-size:.875rem;line-height:1.55}
    .pv .pd-bar{display:flex;align-items:center;gap:8px;margin-bottom:16px}
    .pv .pd-act,.pv .pd-io{height:44px;border:0;background:var(--surface);color:var(--text);cursor:pointer}
    .pv .pd-act{width:57%;margin-right:auto;border-radius:999px;font:600 .9375rem var(--sans)}
    .pv .pd-act.on{background:var(--white-grad);color:var(--on-fill)}
    .pv .pd-io{flex:none;display:grid;place-items:center;width:44px;border-radius:50%}
    .pv .pd-act:disabled,.pv .pd-io:disabled{opacity:.4;cursor:default}
    .pv .pd-shots{display:grid;grid-template-columns:812fr 297fr;gap:8px}
    .pv .pd-shot{display:grid;place-items:center;min-width:0;overflow:hidden;border-radius:20px;background:var(--surface);color:var(--faint)}
    .pv .pd-shot.wide{aspect-ratio:812/488}
    .pv .pd-shot img{width:100%;height:100%;min-height:0;object-fit:cover}
    .pv .pd-shot svg{width:32px;height:32px}`);
  document.head.appendChild(style);

  const box = el('div', 'pv sheet-body');
  sheet.appendChild(box);
  const page = el('div', 'pv sheet-body');
  sub.appendChild(page);
  let db, show, rows = [], pushed = [], open = null, timer, live;
  let stores = [], leave;
  const PLANS = { nonprofit: 'Non Profit • Free of Charge', paid: 'For Profit • Paid Usage', hybrid: 'Hybrid • Free and Paid' };
  const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const label = (s) => s.replace(/_/g, ' ');

  const apps = () => {
    const map = new Map();
    rows.forEach((r) => {
      if (!map.has(r.origin)) map.set(r.origin, { ...r, logs: [] });
      map.get(r.origin).logs.push(r);
    });
    return [...map.values()].sort((a, b) => a.app_name.localeCompare(b.app_name));
  };

  const logo = (a) => {
    const n = el('span', 'pv-logo', a.app_name[0].toUpperCase());
    if (a.app_icon) {
      const img = el('img');
      img.src = a.app_icon;
      img.alt = '';
      img.onload = () => n.replaceChildren(img);
    }
    return n;
  };

  const add = (parent, ...kids) => { parent.append(...kids); return parent; };
  const icon = (d, label) => {
    const b = el('button', 'pd-io');
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
    return b;
  };

  const shot = (src, cls) => {
    const node = el('div', 'pd-shot ' + cls);
    const none = () => { node.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" role="img" aria-label="No image"><circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/></svg>'; };
    if (!src) {
      none();
      return node;
    }
    const img = el('img');
    img.alt = '';
    img.referrerPolicy = 'no-referrer';
    img.onerror = none;
    img.src = src;
    node.appendChild(img);
    return node;
  };

  const detail = (a) => {
    const pulls = a.logs.filter((l) => l.status === 'approved');
    const logs = pulls.map((l) => ({ at: l.created_at, type: 'Pull', data: l.granted || [] }))
      .concat(pushed.filter((l) => l.origin === a.origin).map((l) => ({ at: l.created_at, type: l.type, data: l.data, bytes: l.bytes })))
      .sort((x, y) => new Date(y.at) - new Date(x.at));
    const shared = {};
    pulls.forEach((l) => (l.granted || []).forEach((p) => {
      shared[p] = shared[p] || { item: label(p), times: 0, last: l.created_at };
      shared[p].times++;
    }));
    const items = Object.values(shared);

    const name = el('div');
    add(name, el('h3', null, a.app_name));
    if (a.app_org) name.appendChild(el('p', 'pd-org', a.app_org));
    if (PLANS[a.app_plan]) name.appendChild(el('p', null, PLANS[a.app_plan]));
    const toggle = el('button', 'pd-act' + (a.blocked ? ' on' : ''), a.blocked ? 'Enable' : 'Disable');
    toggle.type = 'button';
    toggle.onclick = async () => {
      toggle.disabled = true;
      const { error } = await db.rpc('set_app_blocked', { app_origin: a.origin, block: !a.blocked });
      if (error) { toggle.disabled = false; return; }
      load();
    };

    const store = stores.find((x) => x.origin === a.origin) || { data: {}, editable: {} };
    const served = a.logs[a.logs.length - 1];

    const up = icon('M12 15V4M8 8l4-4 4 4M4 15v5h16v-5', 'Upload info');
    const note = el('p', 'set-msg');
    note.setAttribute('role', 'status');
    const picker = el('input');
    picker.type = 'file';
    picker.accept = '.json,application/json';
    picker.hidden = true;
    const editableKeys = Object.keys(store.editable);
    up.disabled = !editableKeys.length;
    up.onclick = () => picker.click();
    picker.onchange = async () => {
      const file = picker.files[0];
      picker.value = '';
      if (!file) return;
      let patch;
      try {
        if (file.size > 60000) throw new Error('File is too large.');
        const parsed = JSON.parse(await file.text());
        patch = isObj(parsed) && isObj(parsed.data) ? parsed.data : parsed;
        if (!isObj(patch)) throw new Error('File must contain a JSON object.');
      } catch (e) {
        note.textContent = e instanceof SyntaxError ? 'Not a valid JSON file.' : e.message;
        return;
      }
      const { error } = await db.rpc('set_my_app_data', { app_origin: a.origin, patch });
      if (error) { note.textContent = error.message; return; }
      load();
    };
    const down = icon('M12 4v11M8 11l4 4 4-4M4 15v5h16v-5', 'Download info');
    down.onclick = () => {
      const editableNow = Object.fromEntries(editableKeys.filter((k) => Object.hasOwn(store.data, k)).map((k) => [k, store.data[k]]));
      const text = JSON.stringify({ app: a.app_name, origin: a.origin, organization: a.app_org, plan: PLANS[a.app_plan] || null, description: a.app_desc, served: { at: served.created_at, device: served.agent ? agentName(served.agent) : null, ip: served.ip }, template: store.editable, data: editableNow, saved: store.data, permissions: items, logs }, null, 2);
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      const link = el('a');
      link.href = url;
      link.download = a.app_name + '.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    sub.setAttribute('aria-label', a.app_name);
    page.replaceChildren(
      add(el('div', 'pd-head'), logo(a), name),
      el('p', 'pd-desc', a.app_desc || ''),
      add(el('div', 'pd-bar'), toggle, down, up),
      add(el('div', 'pd-shots'), shot(a.app_wide, 'wide'), shot(a.app_tall, 'tall')),
      note, picker);
  };

  const list = el('div');
  function paintList() {
    const grp = el('div', 'grp');
    apps().forEach((a) => {
      const row = el('button', 'row pv-app');
      row.type = 'button';
      row.append(logo(a), el('span', 'pv-name', a.app_name + (a.blocked ? ' (off)' : '')));
      row.onclick = () => { open = a.origin; detail(a); page.scrollTop = 0; show(); };
      grp.appendChild(row);
    });
    list.replaceChildren(...(grp.firstChild ? [grp] : []));
  }

  function paint() {
    const current = apps().find((a) => a.origin === open);
    if (current) detail(current);
    if (!box.contains(list)) box.replaceChildren(list);
    paintList();
  }

  async function load() {
    const [{ data, error }, extra, saved] = await Promise.all([db.rpc('my_providers'), db.rpc('my_app_logs'), db.rpc('my_app_data')]);
    if (error) {
      if (!sub.classList.contains('open')) box.replaceChildren(el('p', 'set-msg', "Couldn't load apps."));
      return;
    }
    rows = data;
    if (!rows.length) return leave();
    pushed = extra.data || [];
    stores = saved.data || stores;
    paint();
  }

  window.showProviders = (client, openDetail, onEmpty) => {
    db = client;
    leave = onEmpty;
    show = openDetail;
    open = null;
    load();
    live = live || db.channel('app_logs')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'app_logs' }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'signin_requests' }, () => load())
      .subscribe();
    clearInterval(timer);
    timer = setInterval(() => {
      if (!sheet.classList.contains('open') && !sub.classList.contains('open')) {
        clearInterval(timer);
        db.removeChannel(live);
        live = null;
      }
      else if (!document.hidden) load();
    }, 15000);
  };
})();
  $('setAuthcard').addEventListener('click', () => openSheet('authcard'));
  const authcard = (() => {
    const KINDS = [['face', 'Face'], ['finger', 'Fingerprint']];
    const list = $('cardList');
    const view = $('cardView');
    let rotation = null;
    let page = null;
    let who = null;
    let sig = '';
    let seq = 0;
    let busy = false;
    let order;
    let sending = false;
    let rules = null;
    let known = null;
    let saving = false;
    let month = null;
    let uses = {};
    const short = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

    const row = (cls, text, value, run) => {
      const b = el('button', cls);
      b.type = 'button';
      b.append(el('span', null, text));
      if (value) b.append(el('span', 'row-val', value));
      b.addEventListener('click', run);
      return b;
    };
    const group = (rows) => {
      const box = el('div', 'grp');
      box.append(...rows);
      return box;
    };
    const head = (title, hint) => view.append(el('h3', null, title), el('p', 'ask-hint', hint));
    const action = (text, run) => {
      const b = el('button', 'btn btn-primary', text);
      b.type = 'button';
      b.addEventListener('click', run);
      view.append(b);
    };

    function paintValue() {
      $('rotationBtn').disabled = rotation === null;
      $('rotationVal').textContent = rotation === null ? '' : rotation ? 'On' : 'Off';
    }

    async function load() {
      if (!sb || !user) return;
      const uid = user.id;
      const [turning, ordered, ruled, used] = await Promise.all([sb.rpc('card_rotation'), sb.rpc('card_order'), sb.rpc('card_rules_get'), sb.rpc('my_providers')]);
      if (!user || user.id !== uid) return;
      if (!ruled.error) rules = ruled.data;
      else if (!rules) rules = false;
      known = used.error ? null : appNames(used.data);
      if (!turning.error) rotation = turning.data;
      if (!ordered.error) order = ordered.data;
      paintValue();
      paint();
      if (page === 'status') loadMonth();
    }

    const theme = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

    function preview() {
      const b = el('button', 'flip');
      b.type = 'button';
      b.setAttribute('aria-label', 'Flip card');
      b.setAttribute('aria-pressed', 'false');
      const turner = el('span');
      AuthoscaCard.faces(theme(), cardId).forEach((markup) => {
        const face = el('span');
        face.innerHTML = markup;
        turner.append(face);
      });
      b.append(turner);
      b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')));
      view.append(b);
    }

    function message() {
      const p = el('p', 'set-msg err');
      p.setAttribute('role', 'alert');
      p.hidden = true;
      view.append(p);
      return p;
    }

    function delivery() {
      head('Delivery', 'How would you like your Authcard?');
      const choice = (name, about, to) => {
        const b = el('button', 'row duo');
        b.type = 'button';
        const text = el('span');
        text.append(el('span', null, name), el('span', 'siv-desc', about));
        b.append(text);
        b.addEventListener('click', () => open(to));
        return b;
      };
      view.append(group([
        choice('Digital', 'Ready now. See both sides and save it to this device.', 'digital'),
        choice('Physical', order ? 'Pre-ordered. Arrives April to May 2027.' : 'Free pre-order. Arrives April to May 2027.', 'physical'),
      ]));
    }

    function digital() {
      const title = 'Digital card';
      if (!cardId || rotation === null) return head(title, 'Loading\u2026');
      head(title, rotation ? 'Tap the card to flip it. Rotation is on, so a saved image stops working after one use.' : 'Tap the card to flip it. Keep a saved image private.');
      preview();
      const b = el('button', 'btn btn-primary', 'Save card');
      b.type = 'button';
      view.append(b);
      const msg = message();
      b.addEventListener('click', async () => {
        b.disabled = true;
        note(msg, '');
        try {
          if (await prints.gate()) {
            await AuthoscaCard.save(theme(), cardId);
            sb.rpc('card_saved').then(() => {}, () => {});
          }
        } catch (_) {
          note(msg, "Couldn't save the card. Try again.");
        }
        b.disabled = false;
      });
    }

    function physical() {
      const title = 'Physical card';
      if (!cardId || order === undefined) return head(title, 'Loading\u2026');
      head(title, (order ? 'You are on the pre-order list.' : 'Free pre-order.') + ' Cards arrive April to May 2027, in the light or dark color you are using when you save.');
      preview();
      if (order && order.status !== 'preordered') return view.append(el('p', 'set-msg', 'Your order is ' + order.status + '.'));
      const form = el('form');
      form.noValidate = true;
      const field = (tag, label, max, value) => {
        const input = el(tag, 'in');
        input.placeholder = label;
        input.setAttribute('aria-label', label);
        input.maxLength = max;
        input.value = value || '';
        form.append(input);
        return input;
      };
      const saved = order || {};
      const name = field('input', 'Full name', 80, saved.name || (profile && profile.legal_name));
      const phone = field('input', 'Phone, like +63 917 123 4567', 24, saved.phone || (account && account.phone));
      phone.type = 'tel';
      const address = field('textarea', 'Complete shipping address', 200, saved.address || (account && account.home && account.home.line));
      const actions = el('div', 'ask-actions');
      const send = el('button', 'btn btn-primary', order ? 'Update pre-order' : 'Pre-order');
      send.type = 'submit';
      actions.append(send);
      let cancel = null;
      if (order) {
        cancel = el('button', 'ask-clear');
        cancel.type = 'button';
        cancel.setAttribute('aria-label', 'Cancel pre-order');
        cancel.title = 'Cancel pre-order';
        cancel.innerHTML = $('fingerDelete').innerHTML;
        actions.append(cancel);
      }
      form.append(actions);
      view.append(form);
      const msg = message();
      const run = async (rpcName, args) => {
        if (sending || !user) return;
        const uid = user.id;
        sending = true;
        send.disabled = true;
        note(msg, '');
        const { data, error } = await sb.rpc(rpcName, args);
        sending = false;
        if (!user || user.id !== uid) return;
        send.disabled = false;
        if (error) return note(msg, error.message);
        order = data || null;
        paint(true);
        $('authcardSheet').querySelector('.sheet-body').scrollTop = 0;
      };
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const lib = window.libphonenumber;
        const number = lib && lib.parsePhoneNumberFromString(phone.value, 'PH');
        if (lib && !(number && number.isValid())) return note(msg, 'Enter a valid phone number.');
        run('card_preorder', { p_theme: theme(), p_name: name.value, p_phone: number ? number.number : phone.value.replace(/[^0-9+]/g, ''), p_address: address.value });
      });
      if (cancel) cancel.addEventListener('click', () => { if (window.confirm('Cancel your pre-order?')) run('card_preorder_cancel'); });
    }

    async function rotate(on) {
      if (busy || !user || rotation === null || on === rotation) return;
      const uid = user.id;
      busy = true;
      rotation = on;
      paintValue();
      paint();
      const { error } = await sb.rpc('card_rotation', { p_on: on });
      busy = false;
      if (!user || user.id !== uid) return;
      if (error) {
        rotation = !on;
        toast("Couldn't save. Try again.");
      }
      paintValue();
      paint();
    }

    function locate() {
      AuthoscaMap.mount(view);
      AuthoscaMap.update(place.list(), place.live());
      place.check();
    }

    async function assign(d, kind) {
      if (busy) return;
      const on = d.recognizer[kind] === undefined;
      if (d.recognizer[kind] && !window.confirm('Remove this recognizer?')) return;
      busy = true;
      paint();
      try {
        if (await prints.gate()) {
          const { data, error } = await sb.rpc('recognizer_assign', { p_delegation: d.id, p_kind: kind, p_on: on });
          if (error || data) toast(error ? error.message : data);
          await loadActivity();
        }
      } finally {
        busy = false;
        paint();
      }
    }

    function recognizer(delegates) {
      const title = 'Recognizer';
      if (!prints.known()) return head(title, 'Loading\u2026');
      if (!prints.secured()) {
        head(title, 'Switch on 2SIV in Identity to assign a recognizer.');
        return action('Identity', () => openSheet('identity'));
      }
      if (!delegates.length) {
        head(title, 'You need at least one delegate who accepted your request.');
        return action('Delegations', () => openSheet('delegation'));
      }
      const d = delegates.find((x) => x.id === who);
      if (d) {
        head(title, d.email + ' accepts on their own account with their own face or fingerprint. Tap again to remove.');
        view.append(group(KINDS.map(([kind, name]) => {
          const state = d.recognizer[kind];
          const b = row('row opt', name, state === undefined ? 'Ask' : state ? 'Assigned' : 'Requested', () => assign(d, kind));
          b.disabled = busy;
          return b;
        })));
        return;
      }
      head(title, 'Choose a delegate who can be recognized for your Authcard.');
      view.append(group(delegates.map((x) => {
        const done = KINDS.filter(([kind]) => x.recognizer[kind]).map(([, name]) => name);
        const value = done.join(', ') || (Object.keys(x.recognizer).length ? 'Requested' : 'None');
        return row('row', x.email, value, () => open('recognizer', x.id));
      })));
    }

    const RULES = {
      limits: ['day', 'week', 'month', 'app_day', 'gap'],
      schedule: ['days', 'from', 'to', 'pause', 'expires'],
      places: ['places'],
      place: ['places'],
      apps: ['new_apps', 'only'],
      privacy: ['never'],
      security: ['auto_off', 'lock', 'delegate'],
    };
    const rule = () => (rules && rules.rules) || {};
    const without = (keys) => Object.fromEntries(Object.entries(rule()).filter(([k]) => !keys.includes(k)));
    const distance = (m) => (m < 1000 ? m + ' m' : m / 1000 + ' km');
    const label = (text) => view.append(el('p', 'dev-title', text));

    async function saveRules(next, msg, done) {
      if (saving || !user) return;
      const uid = user.id;
      saving = true;
      note(msg, '');
      try {
        if (!(await prints.gate())) return;
        const { data, error } = await sb.rpc('card_rules_set', { p_rules: { ...next, tz: Intl.DateTimeFormat().resolvedOptions().timeZone } });
        if (!user || user.id !== uid) return;
        if (error) return note(msg, error.message);
        rules = data;
        if (done) done();
        else paint(true);
      } finally {
        saving = false;
      }
    }

    function footer(section, collect) {
      const actions = el('div', 'ask-actions');
      const send = el('button', 'btn btn-primary', 'Save');
      send.type = 'button';
      const trash = el('button', 'ask-clear');
      trash.type = 'button';
      trash.setAttribute('aria-label', 'Clear these rules');
      trash.title = 'Clear these rules';
      trash.innerHTML = $('fingerDelete').innerHTML;
      trash.disabled = !RULES[section].some((k) => k in rule());
      actions.append(send, trash);
      view.append(actions);
      const msg = message();
      send.addEventListener('click', () => {
        const values = collect((text) => note(msg, text));
        if (values) saveRules({ ...without(RULES[section]), ...values }, msg, () => history.back());
      });
      trash.addEventListener('click', () => { if (window.confirm('Clear these rules?')) saveRules(without(RULES[section]), msg, () => history.back()); });
    }

    function check(text, on, value) {
      const b = row('row opt', text, value, () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')));
      b.setAttribute('aria-pressed', String(!!on));
      return b;
    }
    const checked = (pairs) => pairs.filter(([, b]) => b.getAttribute('aria-pressed') === 'true').map(([key]) => key);

    function chips(options, selected, single) {
      const box = el('div', 'chips');
      const pairs = options.map(([key, text]) => {
        const b = el('button', 'chip', text);
        b.type = 'button';
        b.setAttribute('aria-pressed', String(selected.includes(key)));
        b.addEventListener('click', () => {
          if (single) pairs.forEach(([, other]) => other.setAttribute('aria-pressed', String(other === b)));
          else b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
          box.dispatchEvent(new Event('change'));
        });
        box.append(b);
        return [key, b];
      });
      view.append(box);
      return { box, value: () => checked(pairs) };
    }

    function inputs(fields) {
      const made = {};
      view.append(group(fields.map(([key, text, type, value]) => {
        const line = el('label', 'row opt rule');
        const input = el('input');
        input.type = type;
        if (type === 'number') {
          input.min = 1;
          input.max = 1440;
          input.inputMode = 'numeric';
          input.placeholder = 'Off';
        }
        input.value = value === undefined ? '' : value;
        line.append(el('span', null, text), input);
        made[key] = input;
        return line;
      })));
      return made;
    }

    let listed;
    function paintRules() {
      const r = rule();
      document.querySelectorAll('#cardList [data-rule]').forEach((b) => {
        b.disabled = !rules;
        b.lastElementChild.textContent = rules ? (RULES[b.dataset.rule].some((k) => k in r) ? 'On' : 'Off') : '';
      });
      const next = JSON.stringify(rules);
      if (next === listed) return;
      listed = next;
      const box = $('cardRules');
      box.replaceChildren();
      if (!rules) {
        if (rules === false) box.append(el('p', 'set-msg', "Couldn't load your rules. Go back and try again."));
        return;
      }
      if (Object.keys(without(['tz'])).length) {
        const msg = el('p', 'set-msg err');
        msg.setAttribute('role', 'alert');
        msg.hidden = true;
        const b = el('button', 'link-btn', 'Remove all rules');
        b.type = 'button';
        b.addEventListener('click', () => { if (window.confirm('Remove all rules?')) saveRules({}, msg); });
        box.append(b, msg);
      }
    }

    const monthStart = () => month || new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const monthKey = () => monthStart().toLocaleDateString('en-CA');

    async function loadMonth() {
      if (!sb || !user) return;
      const uid = user.id;
      const key = monthKey();
      const { data, error } = await sb.rpc('card_calendar', { p_month: key, p_tz: Intl.DateTimeFormat().resolvedOptions().timeZone });
      if (!user || user.id !== uid) return;
      if (!error) uses[key] = data;
      else if (!uses[key]) uses[key] = null;
      paint();
    }

    function status() {
      head('Status', 'How often your card was used each day.');
      const first = monthStart();
      const year = first.getFullYear();
      const at = first.getMonth();
      const today = new Date();
      const current = year === today.getFullYear() && at === today.getMonth();
      const days = uses[monthKey()];
      const arrow = (text, about, by) => {
        const b = el('button', 'chip', text);
        b.type = 'button';
        b.setAttribute('aria-label', about);
        b.addEventListener('click', () => {
          month = new Date(year, at + by, 1);
          paint();
          loadMonth();
        });
        return b;
      };
      const bar = el('div', 'cal-bar');
      const next = arrow('\u203a', 'Next month', 1);
      next.disabled = current;
      bar.append(arrow('\u2039', 'Previous month', -1), el('p', null, first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })), next);
      const grid = el('div', 'cal');
      ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach((d) => grid.append(el('span', 'cal-head', d)));
      for (let i = 0; i < first.getDay(); i++) grid.append(el('i'));
      let total = 0;
      for (let d = 1, last = new Date(year, at + 1, 0).getDate(); d <= last; d++) {
        const n = (days && days[d]) || 0;
        const cell = el('span', current && d === today.getDate() ? 'cal-today' : null);
        cell.setAttribute('role', 'img');
        cell.setAttribute('aria-label', 'Day ' + d + ', uses: ' + n);
        cell.append(el('small', null, d), el('b', null, n ? short.format(n) : ''));
        grid.append(cell);
        total += n;
      }
      view.append(bar, grid, el('p', 'set-msg', days === null ? "Couldn't load your status. Go back and try again." : days ? 'Total uses: ' + short.format(total) : 'Loading\u2026'));
    }

    function limits() {
      head('Limits', 'Leave a box empty for no limit.');
      const r = rule();
      const made = inputs([['day', 'Usage/day', 'number', r.day], ['week', 'Usage/week', 'number', r.week], ['month', 'Usage/month', 'number', r.month], ['app_day', 'Usage/app', 'number', r.app_day], ['gap', 'Usage/mins', 'number', r.gap]]);
      footer('limits', (fail) => {
        const values = {};
        for (const [key, input] of Object.entries(made)) {
          if (!input.value && !input.validity.badInput) continue;
          const n = Number(input.value);
          if (!Number.isInteger(n) || n < 1 || n > 1440) return fail('Use whole numbers from 1 to 1440.');
          values[key] = n;
        }
        return values;
      });
    }

    function schedule() {
      head('Schedule', 'Choose when your card works.');
      const r = rule();
      const on = r.days || [0, 1, 2, 3, 4, 5, 6];
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((name, i) => [i, check(name, on.includes(i))]);
      view.append(group(days.map(([, b]) => b)));
      const paused = r.pause && new Date(r.pause) > new Date() ? new Date(r.pause).toLocaleDateString('en-CA') : '';
      const made = inputs([['from', 'From', 'time', r.from], ['to', 'Until', 'time', r.to], ['pause', 'Paused until', 'date', paused], ['expires', 'Last day of use', 'date', r.expires]]);
      footer('schedule', (fail) => {
        const picked = checked(days);
        if (!picked.length) return fail('Pick at least one day.');
        const values = picked.length < 7 ? { days: picked } : {};
        const from = made.from.value;
        const to = made.to.value;
        if (from && from === to) return fail('The start and end times must differ.');
        if (from) values.from = from;
        if (to) values.to = to;
        if (made.pause.value) {
          const until = new Date(made.pause.value + 'T00:00:00');
          if (until <= new Date()) return fail('Pick a pause date after today.');
          values.pause = until.toISOString();
        }
        if (made.expires.value) values.expires = made.expires.value;
        return values;
      });
    }

    function places() {
      head('Places', 'Checked against where your phone was in the last 15 minutes. If that is unknown, the card is blocked.');
      const list = rule().places || [];
      const msg = el('p', 'set-msg err');
      msg.setAttribute('role', 'alert');
      msg.hidden = true;
      if (list.length) view.append(group(list.map((p, i) => row('row opt', p.name, (p.mode === 'allow' ? 'Allowed' : 'Blocked') + ' \u00b7 ' + distance(p.radius), () => {
        if (window.confirm('Remove ' + p.name + '?')) saveRules({ ...without(['places']), places: list.filter((_, n) => n !== i) }, msg);
      }))));
      view.append(msg);
      if (list.length < 10) action('Create', () => open('place'));
    }

    function mapPicker(start, radius) {
      const box = el('div', 'map found');
      const tiles = el('div', 'map-tiles');
      const ring = el('span', 'map-ring');
      const credit = el('a', 'map-credit', '\u00a9 OpenStreetMap');
      credit.href = 'https://www.openstreetmap.org/copyright';
      credit.target = '_blank';
      credit.rel = 'noopener noreferrer';
      box.append(tiles, ring, el('span', 'map-dot'), credit);
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', 'Drag the map to put the pin on your place');
      const cache = new Map();
      const fingers = new Map();
      let z = 15, x = 0, y = 0, spread = 0;
      const latitude = () => Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI;
      function draw() {
        const n = 2 ** z;
        const reach = (box.clientWidth || 440) / 512;
        const shown = [];
        for (let tx = Math.floor(x * n - reach); tx <= Math.floor(x * n + reach); tx++) {
          for (let ty = Math.floor(y * n - reach); ty <= Math.floor(y * n + reach); ty++) {
            if (ty < 0 || ty >= n) continue;
            const key = z + '/' + tx + '/' + ty;
            let img = cache.get(key);
            if (!img) {
              img = el('img');
              img.alt = '';
              img.draggable = false;
              img.src = 'https://tile.openstreetmap.org/' + z + '/' + ((tx % n) + n) % n + '/' + ty + '.png';
              img.onerror = () => { cache.delete(key); img.remove(); };
              cache.set(key, img);
            }
            img.style.left = 'calc(50% + ' + Math.round((tx - x * n) * 256) + 'px)';
            img.style.top = 'calc(50% + ' + Math.round((ty - y * n) * 256) + 'px)';
            shown.push(img);
          }
        }
        tiles.replaceChildren(...shown);
        ring.style.width = 2 * radius() / (156543.03 * Math.cos(latitude() * Math.PI / 180) / n) + 'px';
      }
      const zoom = (by) => { z = Math.max(3, Math.min(18, z + by)); draw(); };
      const apart = () => {
        const [a, b] = [...fingers.values()];
        return Math.hypot(a.x - b.x, a.y - b.y);
      };
      box.addEventListener('pointerdown', (e) => {
        if (e.target === credit) return;
        box.setPointerCapture(e.pointerId);
        fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (fingers.size === 2) spread = apart();
      });
      box.addEventListener('pointermove', (e) => {
        const last = fingers.get(e.pointerId);
        if (!last) return;
        fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (fingers.size === 1) {
          const size = 256 * 2 ** z;
          x -= (e.clientX - last.x) / size;
          y = Math.max(0, Math.min(1, y - (e.clientY - last.y) / size));
          draw();
        } else if (fingers.size === 2 && spread) {
          const ratio = apart() / spread;
          if (ratio > 1.4 || ratio < 0.7) {
            spread = apart();
            zoom(ratio > 1 ? 1 : -1);
          }
        }
      });
      ['pointerup', 'pointercancel'].forEach((type) => box.addEventListener(type, (e) => { fingers.delete(e.pointerId); spread = 0; }));
      return {
        box,
        draw,
        zoom,
        go(p) {
          const rad = p.lat * Math.PI / 180;
          x = (p.lon + 180) / 360;
          y = (1 - Math.asinh(Math.tan(rad)) / Math.PI) / 2;
          draw();
        },
        spot: () => ({ lat: Number(latitude().toFixed(6)), lon: Number((((x % 1) + 1) % 1 * 360 - 180).toFixed(6)) }),
      };
    }

    function addPlace() {
      head('Create', 'Drag the map so the pin sits on the spot.');
      const name = el('input', 'in');
      name.placeholder = 'Name, like Home';
      name.setAttribute('aria-label', 'Place name');
      name.maxLength = 30;
      view.append(name);
      const here = () => place.list().find((p) => p.own);
      let size = 500;
      const map = mapPicker(here(), () => size);
      view.append(map.box);
      const tools = el('div', 'chips');
      [['\u2212', 'Zoom out', () => map.zoom(-1)], ['My location', 'Go to my location', () => { const p = here(); if (p) map.go(p); }], ['+', 'Zoom in', () => map.zoom(1)]].forEach(([text, about, run]) => {
        const b = el('button', 'chip', text);
        b.type = 'button';
        b.setAttribute('aria-label', about);
        b.addEventListener('click', run);
        tools.append(b);
      });
      view.append(tools);
      label('How far around it');
      const radius = chips([200, 500, 1000, 5000].map((m) => [m, distance(m)]), [size], true);
      radius.box.addEventListener('change', () => { size = radius.value()[0]; map.draw(); });
      label('What happens there');
      const mode = chips([['allow', 'Only works here'], ['block', 'Blocked here']], ['allow'], true);
      const actions = el('div', 'ask-actions');
      const send = el('button', 'btn btn-primary', 'Create');
      send.type = 'button';
      actions.append(send);
      view.append(actions);
      const msg = message();
      send.addEventListener('click', () => {
        if (!name.value.trim()) return note(msg, 'Give this place a name.');
        const added = { name: name.value.trim(), ...map.spot(), radius: size, mode: mode.value()[0] };
        saveRules({ ...without(['places']), places: [...(rule().places || []), added] }, msg, () => history.back());
      });
      map.go(here() || { lat: 14.5995, lon: 120.9842 });
    }

    function apps() {
      const r = rule();
      const listed = known && (known.size || (r.only || []).length);
      head('Apps', 'Block new apps stops any app you haven\u2019t approved before.' + (listed ? ' Checking apps allows only those.' : ''));
      if (!known) {
        if (known === null) loadKnown();
        view.append(el('p', 'set-msg', known === false ? 'Loading\u2026' : "Couldn't load your apps. Go back and try again."));
        return;
      }
      const fresh = check('Block new apps', r.new_apps);
      view.append(group([fresh]));
      const names = new Map(known);
      (r.only || []).forEach((key) => { if (!names.has(key)) names.set(key, pretty(key)); });
      const pairs = [...names].map(([key, name]) => [key, check(name, (r.only || []).includes(key))]);
      if (pairs.length) view.append(group(pairs.map(([, b]) => b)));
      footer('apps', () => {
        const values = {};
        if (checked([['new', fresh]]).length) values.new_apps = true;
        const only = checked(pairs);
        if (only.length) values.only = only;
        return values;
      });
    }

    function appNames(apps) {
      return new Map(apps.map((a) => [a.origin || a.app_name, a.app_name]));
    }

    async function loadKnown() {
      const uid = user.id;
      known = false;
      const { data, error } = await sb.rpc('my_providers');
      if (!user || user.id !== uid) return;
      known = error ? undefined : appNames(data);
      paint(true);
    }

    function privacy() {
      head('Privacy', 'Checked details are never shared, even when an app asks and you approve.');
      const never = rule().never || [];
      const pairs = Object.entries(SCOPE_NAMES).filter(([key]) => key !== 'phone').map(([key, name]) => [key, check(name[0].toUpperCase() + name.slice(1), never.includes(key))]);
      view.append(group(pairs.map(([, b]) => b)));
      footer('privacy', () => {
        const picked = checked(pairs);
        return picked.length ? { never: picked } : {};
      });
    }

    function security(delegates) {
      head('Security', 'Extra ways to protect your card.');
      const r = rule();
      const off = check('Turn card off after each use', r.auto_off);
      view.append(group([off]));
      label('Turn card off after this many denials in 1 hour');
      const lock = chips([[0, 'Never'], [3, '3'], [5, '5'], [10, '10']], [r.lock || 0], true);
      label(delegates ? 'When these rules block, ask a delegate' : 'Add a delegate to use these');
      const pairs = [['limits', 'Limits'], ['schedule', 'Schedule'], ['places', 'Places'], ['apps', 'Apps']].map(([key, name]) => {
        const b = check(name, (r.delegate || []).includes(key));
        b.disabled = !delegates && !(r.delegate || []).includes(key);
        return [key, b];
      });
      view.append(group(pairs.map(([, b]) => b)));
      footer('security', () => {
        const values = {};
        if (checked([['off', off]]).length) values.auto_off = true;
        const n = lock.value()[0];
        if (n) values.lock = n;
        const asked = checked(pairs);
        if (asked.length) values.delegate = asked;
        return values;
      });
    }

    function customize() {
      if (!rules) return head('Rules', rules === false ? "Couldn't load your rules. Go back and try again." : 'Loading\u2026');
      if (page === 'limits') limits();
      else if (page === 'schedule') schedule();
      else if (page === 'places') places();
      else if (page === 'place') addPlace();
      else if (page === 'apps') apps();
      else if (page === 'privacy') privacy();
      else security(deleg.delegates.filter((d) => d.accepted).length);
    }

    function paint(force) {
      paintRules();
      if (!page) return;
      const delegates = page === 'recognizer' ? deleg.delegates.filter((d) => d.accepted) : [];
      const next = JSON.stringify([page, who, page === 'rotation' && rotation, page === 'recognizer' && [prints.known(), prints.secured(), busy, delegates],
        page === 'delivery' && !!order, page === 'digital' && [cardId, rotation, theme()], page === 'physical' && [!!cardId, order], page === 'status' && [monthKey(), uses[monthKey()] === undefined ? 0 : uses[monthKey()]],
        page in RULES && [rules && rules.rules, rules === false, page === 'security' && deleg.delegates.filter((d) => d.accepted).length]]);
      if (!force && next === sig) return;
      sig = next;
      seq++;
      view.replaceChildren();
      if (page === 'rotation') {
        head('Rotation', 'The Authport rewrites your QR code after every use. Recommended for physical cards, not for digital ones.');
        view.append(group([['On', true], ['Off', false]].map(([text, on]) => {
          const b = row('row opt', text, '', () => rotate(on));
          b.setAttribute('aria-pressed', String(rotation === on));
          b.disabled = rotation === null;
          return b;
        })));
      } else if (page === 'status') status();
      else if (page === 'tracking') {
        head('Tracking', 'Where your devices were last seen.');
        locate();
      } else if (page in RULES) customize();
      else if (page === 'delivery') delivery();
      else if (page === 'digital') digital();
      else if (page === 'physical') physical();
      else recognizer(delegates);
    }

    function show(state) {
      page = (state && state.card) || null;
      who = (state && state.who) || null;
      list.hidden = !!page;
      view.hidden = !page;
      seq++;
      sig = '';
      view.replaceChildren();
      $('authcardSheet').querySelector('.sheet-body').scrollTop = 0;
      paint();
      refade(view);
    }

    function open(card, id) {
      history.pushState({ ...history.state, card, who: id }, '');
      show(history.state);
    }

    $('deliveryBtn').addEventListener('click', () => open('delivery'));
    document.querySelectorAll('#cardList [data-rule]').forEach((b) => b.addEventListener('click', () => open(b.dataset.rule)));
    $('rotationBtn').addEventListener('click', () => open('rotation'));
    $('trackingBtn').addEventListener('click', () => open('tracking'));
    $('statusBtn').addEventListener('click', () => {
      month = null;
      open('status');
      loadMonth();
    });
    $('recognizerBtn').addEventListener('click', () => {
      open('recognizer');
      prints.refresh().then(() => paint());
    });
    window.addEventListener('popstate', () => show(history.state));

    return {
      load,
      paint: () => paint(),
      reset: () => {
        rotation = null;
        busy = false;
        order = undefined;
        sending = false;
        rules = null;
        known = null;
        saving = false;
        month = null;
        uses = {};
        paintValue();
        show(null);
      },
    };
  })();
  $('setShowcase').addEventListener('click', () => {
    sample = { id: SHOWCASE, demo: true, app_name: 'Example', status: 'pending', scopes: ['name', 'email', 'avatar'], created_at: new Date().toISOString() };
    deadlines.set(SHOWCASE, Date.now() + 60000);
    paintNotes();
  });
  $('infoBtn').addEventListener('click', () => (openName === 'about' ? closeSheet() : openSheet('about')));
  $('aboutShade').addEventListener('click', closeSheet);
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeSheet));
  document.addEventListener('keydown', (e) => { if (e.key !== 'Escape' || prints.cancel()) return;
    if (!$('askLayer').classList.contains('open')) closeSheet();
    else closeFront();
  });
  document.addEventListener('touchstart', () => {}, { passive: true });
  window.addEventListener('popstate', () => {
    goingBack = false;
    dropStaleState();
    const state = (user && ownState()) || {};
    prints.cancel();
    if ((state.sheet === 'finger' || state.sheet === 'face') && !prints.allowed(state.sheet)) {
      goBack();
      return;
    }
    showSheet(state.sheet || null);
    showField(state.sheet === 'edit' ? state.field : null);
  });

  const heroSlide = $('deck').firstElementChild;
  const isHttps = (s) => typeof s === 'string' && /^https:\/\//i.test(s);
  const pretty = (s) => String(s || '').replace(/^https?:\/\//i, '').replace(/\/$/, '');

  const SCOPE_NAMES = {
    name: 'name', nickname: 'nickname', email: 'email', avatar: 'photo', cover: 'cover', bio: 'bio', pronouns: 'pronouns',
    age: 'age', legal_name: 'legal name', birthday: 'birthday', sex: 'sex', gender: 'gender', religion: 'religion',
    home_address: 'home address', work_address: 'work address', languages: 'languages', phone: 'phone number', citizenship: 'citizenship',
  };
  const OFFICIAL = {
    official: true,
    app_name: 'Authosca',
    icon: 'resource/brand/trans/Dark.png',
    text: "Welcome to Authosca. When an app asks for Auth with your Authcard, you'll grant or deny access.",
  };
  const BADGE = 'M12 2l2.4 2 3.1-.2.8 3 2.6 1.7L19.8 11.4l1.1 2.9-2.6 1.7-.8 3-3.1-.2-2.4 2-2.4-2-3.1.2-.8-3-2.6-1.7 1.1-2.9-1.1-2.9 2.6-1.7.8-3 3.1.2z';
  const noteList = $('noteList');
  const askLayer = $('askLayer');
  const reqStack = $('reqStack');
  const appRoot = $('app');
  const reqNodes = new Map();
  let frontId = null;
  let frontSince = 0;
  const deadlines = new Map();
  const answering = new Set();
  const later = new Set();
  const failures = new Map();
  let requests = [];
  let notices = [];
  let sample = null;
  const SHOWCASE = 'showcase';
  let closeTimer = null;
  const WELCOME_MS = 2500;
  const TAP_GUARD_MS = 200;
  let activityReady = false;
  let details = {};
  let feedAt = 0;
  let notesSig = null;
  let tick = null;
  let activitySeq = 0;
  const noDelegation = () => ({ delegates: [], from: [], requests: [], recognize: [] });
  let deleg = noDelegation();
  let delSig = null;
  const rpc = async (name, args) => {
    const { data, error } = await sb.rpc(name, args);
    return error ? { error: error.message } : data || {};
  };

  const svgEl = (tag, attrs) => {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs).forEach((k) => n.setAttribute(k, attrs[k]));
    return n;
  };
  const statusOf = (r) => (r.status === 'pending' && deadlines.get(r.id) <= Date.now() ? 'expired' : r.status);
  const listScopes = (list) => (list || []).map((s) => SCOPE_NAMES[s] || s).join(', ');
  const clock = (ms) => {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  };

  function noteText(r, when = '') {
    if (r.official || r.notice) return r.text;
    if (r.rec) return r.email + ' wants you as their ' + (r.rec.kind === 'face' ? 'face' : 'fingerprint') + ' recognizer. Accepting checks it is really you.';
    if (r.invite) return r.email + ' wants you to grant or deny app requests for them.';
    const status = statusOf(r);
    const whose = r.for ? 'For ' + r.for + '. ' : '';
    if (status === 'pending') return whose + 'Wants Auth with your Authcard and get your information.' + (r.scopes && r.scopes.length ? ' Requesting: ' + listScopes(r.scopes) + '.' : '');
    if (status === 'approved') return whose + 'Authenticated with ' + (r.for ? 'their' : 'your') + ' Authcard. Shared: ' + listScopes(r.granted) + '.';
    if (status === 'denied') return whose + 'Authentication denied. Nothing was shared.';
    return whose + 'Auth request expired. Nothing was shared.';
  }

  function brandIcon(r) {
    const box = el('span', 'note-icon');
    box.setAttribute('aria-hidden', 'true');
    const sources = [];
    if (r.official) sources.push(r.icon || r.app_icon || OFFICIAL.icon);
    else {
      if (isHttps(r.app_icon)) sources.push(r.app_icon);
      if (isHttps(r.origin)) sources.push(r.origin.replace(/\/$/, '') + '/favicon.ico');
    }
    const next = () => {
      const src = sources.shift();
      if (!src) {
        box.textContent = Array.from(r.app_name || '?')[0].toUpperCase();
        return;
      }
      const img = new Image();
      img.alt = '';
      img.referrerPolicy = 'no-referrer';
      img.onerror = next;
      img.src = src;
      box.replaceChildren(img);
    };
    next();
    return box;
  }

  function noteHead(r) {
    const head = el('div', 'note-head');
    const who = el('div', 'note-who');
    who.appendChild(el('h3', null, r.app_name));
    if (r.official) {
      const tag = el('span', 'note-sub', 'System');
      const badge = svgEl('svg', { viewBox: '0 0 24 24', width: 14, height: 14, role: 'img', 'aria-label': 'Verified' });
      badge.append(
        svgEl('path', { d: BADGE, fill: 'currentColor' }),
        svgEl('path', { d: 'm8.5 12 2.4 2.4 4.6-4.8', fill: 'none', stroke: '#101211', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
      );
      tag.appendChild(badge);
      who.appendChild(tag);
    } else if (isHttps(r.origin)) {
      const link = el('a', 'note-sub note-link', pretty(r.origin));
      link.href = r.origin;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      who.appendChild(link);
    } else if (r.demo) {
      who.appendChild(el('span', 'note-sub', 'Sample app'));
    } else if (!r.notice && !r.invite) {
      who.appendChild(el('span', 'note-sub', 'No website provided'));
    }
    head.append(brandIcon(r), who);
    return head;
  }

  const keyOf = (r) => (r.notice ? 'notice:' + r.id : r.official ? 'official' : r.id);
  const MAX_NOTES = 100;
  const memory = { dismissed: new Set(), deleted: new Set() };
  const storeKey = (kind) => 'authosca:' + kind + ':' + user.id;
  function stored(kind) {
    try {
      return JSON.parse(localStorage.getItem(storeKey(kind)) || '[]');
    } catch (_) {
      return [];
    }
  }
  const has = (kind, key) => memory[kind].has(user.id + key) || stored(kind).includes(key);
  function remember(kind, keys) {
    keys.forEach((key) => memory[kind].add(user.id + key));
    try {
      localStorage.setItem(storeKey(kind), JSON.stringify([...new Set([...stored(kind), ...keys])].slice(-500)));
    } catch (_) {}
  }
  function dismiss(key) {
    remember('dismissed', [key]);
    paintNotes();
  }
  const noteTime = (r) => Date.parse(r.official && !r.notice ? user && user.created_at : r.created_at) || 0;

  function removeNote(key) {
    if (!user) return;
    const at = [...noteList.querySelectorAll('.note:not(.out) .note-x')].findIndex((b) => b.dataset.key === key);
    remember('deleted', [key]);
    paintNotes();
    const left = noteList.querySelectorAll('.note:not(.out) .note-x');
    (left[Math.min(at, left.length - 1)] || sheets.notif).focus({ preventScroll: true });
  }

  function removeButton(r) {
    const b = el('button', 'note-x');
    b.type = 'button';
    b.dataset.key = keyOf(r);
    b.setAttribute('aria-label', 'Delete notification from ' + r.app_name);
    const x = svgEl('svg', { viewBox: '0 0 24 24', width: 18, height: 18, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'aria-hidden': 'true' });
    x.appendChild(svgEl('path', { d: 'M6 6l12 12M18 6 6 18' }));
    b.appendChild(x);
    b.addEventListener('click', () => removeNote(b.dataset.key));
    return b;
  }

  function visibleNotes() {
    const all = [...requests, ...notices, OFFICIAL].filter((r) => !user || !has('deleted', keyOf(r))).sort((a, b) => noteTime(b) - noteTime(a));
    if (user && all.length > MAX_NOTES) remember('deleted', all.splice(MAX_NOTES).map(keyOf));
    return all;
  }

  function footer(start, end) {
    const foot = el('div', 'req-foot');
    foot.append(el('p', null, start), el('p', null, end));
    return [el('hr', 'req-line'), foot];
  }
  const stamp = (time) => {
    const date = new Date(time);
    return isNaN(date) ? 'Time unavailable' : date.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  };

  function fillNotice(node, r) {
    const head = noteHead(r);
    node.replaceChildren(head, el('p', 'note-text notice-text', noteText(r)), ...footer(stamp(r.official && !r.notice ? user.created_at : r.created_at), r.kind || 'Announcement'));
  }

    const autoCloses = (key) => key === 'official' || String(key).startsWith('notice:');

  function closeFront() {
    if (!user || !autoCloses(frontId)) return;
    if (document.querySelector('.dusk')) armClose();
    else dismiss(frontId);
  }

  function armClose() {
    clearTimeout(closeTimer);
    if (document.hidden || !autoCloses(frontId)) return;
    closeTimer = setTimeout(closeFront, WELCOME_MS);
  }

  askLayer.addEventListener('click', (e) => {
    if (!e.target.closest('.req') && Date.now() - frontSince > TAP_GUARD_MS) closeFront();
  });

  function fillNote(card, r) {
    const from = r.for ? r : details[r.id] || {};
    const side = r.official || r.notice ? r.kind || 'Announcement'
      : r.invite ? (r.rec ? 'Recognizer' : 'Delegation')
      : [from.ip ? 'IP ' + from.ip : 'IP unknown', (from.location || '').split(',')[0]].filter(Boolean).join(', ');
    const head = noteHead(r);
    head.appendChild(removeButton(r));
    card.replaceChildren(head, el('p', 'note-text', noteText(r)), ...footer(stamp(r.official && !r.notice ? user && user.created_at : r.created_at), side));
  }

  const stateOf = (r) => [r.id, statusOf(r), answering.has(r.id), failures.get(r.id) || '', JSON.stringify(details[r.id] || '')].join(':');

  function fillInvite(node, r) {
    const row = el('div', 'req-row');
    const actions = el('div', 'req-cta');
    [['Decline', false, 'btn note-btn gs-btn-dark'], ['Accept', true, 'btn btn-primary note-btn']].forEach(([label, accept, cls]) => {
      const b = el('button', cls, label);
      b.type = 'button';
      b.disabled = answering.has(r.id);
      b.addEventListener('click', () => {
        if (frontId !== r.id || Date.now() - frontSince <= 600) return;
        if (r.rec) answerRecognizer(r, accept);
        else answerDelegation(r.id, accept);
      });
      actions.appendChild(b);
    });
    row.append(actions);
    node.replaceChildren(noteHead(r), el('p', 'note-text', noteText(r)), row, ...footer(r.rec ? 'Recognizer request' : 'Delegation request', stamp(r.created_at)));
    if (failures.has(r.id)) {
      const msg = el('p', 'set-msg err', failures.get(r.id));
      msg.setAttribute('role', 'alert');
      node.appendChild(msg);
    }
  }

  function fillRequest(node, r) {
    const choices = [['Deny', false, 'btn note-btn gs-btn-dark'], ['Grant Access', true, 'btn btn-primary note-btn']];
    const row = el('div', 'req-row');
    const left = el('p', 'note-time', 'Expires in ' + clock(deadlines.get(r.id) - Date.now()));
    left.dataset.until = deadlines.get(r.id);
    const actions = el('div', 'req-cta');
    choices.forEach(([label, approve, cls]) => {
      const b = el('button', cls, label);
      b.type = 'button';
      b.disabled = answering.has(r.id);
      b.addEventListener('click', () => {
        if (frontId !== r.id || Date.now() - frontSince <= 600) return;
        if (!approve) decide(r.id, false);
        else prints.approve(r.id).then((ok) => { if (ok && frontId === r.id) decide(r.id, approve); });
      });
      actions.appendChild(b);
    });
    const meta = el('div', 'req-meta');
    const made = new Date(r.created_at);
    meta.append(left, el('p', 'note-time', isNaN(made) ? 'Time unavailable' : made.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })));
    row.append(meta, actions);
    const from = r.for ? r : details[r.id] || {};
    node.replaceChildren(noteHead(r), el('p', 'note-text', noteText(r)), row, ...footer(...(r.demo ? ['Test run', 'Nothing is shared'] : [from.ip ? 'IP ' + from.ip : 'IP unknown', from.location || 'Location unknown'])));
    if (failures.has(r.id)) {
      const msg = el('p', 'set-msg err', failures.get(r.id));
      msg.setAttribute('role', 'alert');
      node.appendChild(msg);
    }
  }

  function paintStack() {
    const pending = user ? [...requests, sample].filter((r) => r && statusOf(r) === 'pending' && !later.has(r.id)) : [];
    const news = user && activityReady && !muted ? [...notices, OFFICIAL].filter((r) => !has('dismissed', keyOf(r)) && !has('deleted', keyOf(r))) : [];
    prints.keep(pending.map((r) => r.id));
    const waiting = [...pending, ...news];
    const ids = new Set(waiting.map(keyOf));
    reqNodes.forEach((node, id) => {
      if (ids.has(id)) return;
      reqNodes.delete(id);
      node.classList.add('out');
      node.inert = true;
      setTimeout(() => node.remove(), 420);
    });
            waiting.forEach((r, i) => {
      const key = keyOf(r);
      let node = reqNodes.get(key);
      if (!node) {
        node = el('article', 'req');
        node.tabIndex = -1;
        reqNodes.set(key, node);
        reqStack.appendChild(node);
      }
      const sig = stateOf(r);
      if (node.dataset.sig !== sig) {
        node.dataset.sig = sig;
        if (r.official || r.notice) fillNotice(node, r);
        else if (r.invite) fillInvite(node, r);
        else fillRequest(node, r);
      }
      node.classList.toggle('front', i === 0);
      node.inert = i > 0;
    });
    const open = waiting.length > 0;
    askLayer.classList.toggle('open', open);
    askLayer.toggleAttribute('inert', !open);
    appRoot.toggleAttribute('inert', open);
    const next = open ? keyOf(waiting[0]) : null;
    if (open) askLayer.setAttribute('aria-label', pending.length ? 'Auth request' : 'Notification');
    if (next !== frontId) {
      frontId = next;
      frontSince = Date.now();
      if (next) reqNodes.get(next).focus({ preventScroll: true });
      armClose();
    }
  }

  const noteNodes = new Map();
  function renderNotes(shown) {
    const move = noteNodes.size > 0 && sheets.notif.classList.contains('open') && !reduceMotion();
    const ease = 'cubic-bezier(0.23, 1, 0.32, 1)';
    const was = new Map();
    if (move) noteNodes.forEach((n, key) => was.set(key, n.getBoundingClientRect().top));
    const keep = new Set(shown.map(keyOf));
    const gone = [...noteNodes].filter(([key]) => !keep.has(key));
    const spots = gone.map(([, n]) => [n.offsetTop, n.offsetLeft, n.offsetWidth]);
    gone.forEach(([key, n], i) => {
      noteNodes.delete(key);
      if (!move) return n.remove();
      const [top, left, width] = spots[i];
      n.getAnimations().forEach((a) => a.cancel());
      Object.assign(n.style, { position: 'absolute', top: top + 'px', left: left + 'px', width: width + 'px' });
      n.classList.add('out');
      n.inert = true;
      n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, fill: 'forwards' }).onfinish = () => n.remove();
    });
    let last = null;
    shown.forEach((r) => {
      const key = keyOf(r);
      let n = noteNodes.get(key);
      if (!n) {
        n = el('article', 'note');
        noteNodes.set(key, n);
      }
      const sig = (user ? user.id : '') + (r.official || r.notice ? JSON.stringify(r) : stateOf(r));
      if (n.dataset.sig !== sig) {
        n.dataset.sig = sig;
        fillNote(n, r);
      }
      let at = last ? last.nextSibling : noteList.firstChild;
      while (at && at.classList.contains('out')) at = at.nextSibling;
      if (at !== n) noteList.insertBefore(n, at);
      last = n;
    });
    if (!move) return;
    noteNodes.forEach((n, key) => {
      n.getAnimations().forEach((a) => a.cancel());
      if (!was.has(key)) {
        n.animate([{ opacity: 0, transform: 'translateY(-12px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 150, easing: ease, fill: 'backwards' });
        return;
      }
      const dy = was.get(key) - n.getBoundingClientRect().top;
      if (dy) n.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: 300, delay: gone.length ? 150 : 0, easing: ease, fill: 'backwards' });
    });
  }

  function paintNotes() {
    const shown = visibleNotes();
    $('notifBtn').disabled = !shown.length;
    paintStack();
    const sig = user ? 'u|' + shown.map((r) => (r.official || r.notice ? keyOf(r) : stateOf(r))).join('|') + '|' + JSON.stringify(notices) : '';
    if (sig !== notesSig && !askLayer.classList.contains('open')) {
      notesSig = sig;
      renderNotes(shown);
    }
    const waiting = [...requests, sample].some((r) => r && !r.invite && statusOf(r) === 'pending');
    if (waiting && !tick) tick = setInterval(countDown, 1000);
    if (!waiting && tick) {
      clearInterval(tick);
      tick = null;
    }
  }

  function countDown() {
    document.querySelectorAll('[data-until]').forEach((n) => {
      n.textContent = 'Expires in ' + clock(Number(n.dataset.until) - Date.now());
    });
    paintNotes();
  }

  async function decide(id, approve) {
    if (!user || answering.has(id)) return;
    if (id === SHOWCASE) {
      sample = null;
      paintNotes();
      return;
    }
    const uid = user.id;
    answering.add(id);
    failures.delete(id);
    paintNotes();
    const asked = requests.find((r) => r.id === id);
    const d = asked && asked.for
      ? await rpc('delegation_vote', { p_request: id, p_approve: approve })
      : await call('decide', { request_id: id, approve });
    answering.delete(id);
    if (!user || user.id !== uid) return;
    if (d.error) failures.set(id, d.error);
    else requests = requests.map((r) => (r.id === id ? { ...r, status: d.status, granted: d.granted } : r));
    paintNotes();
    loadActivity();
    syncProviders();
  }

  async function loadFeed(uid) {
    if (!sb || (Date.now() - feedAt < 60000 && requests.every((r) => r.for || r.invite || details[r.id]))) return;
    feedAt = Date.now();
    const { data, error } = await sb.functions.invoke('authosca-feed', { body: {} });
    if (error || !data || !user || user.id !== uid) return;
    details = data.details || {};
    notices = (data.notices || []).map((n) => ({ ...n, notice: true }));
  }

  async function loadActivity() {
    if (!user) return;
    const uid = user.id;
    const seq = ++activitySeq;
    const [d, g] = await Promise.all([call('activity'), rpc('delegation_feed')]);
    if (!user || user.id !== uid || seq !== activitySeq || d.error) return;
    if (!g.error) deleg = g;
    const invites = deleg.from.filter((f) => !f.accepted).map((f) => ({ id: f.id, invite: true, app_name: 'Delegation', email: f.email, status: 'pending', created_at: f.created_at }));
    const asks = (deleg.recognize || []).map((a) => ({ id: ['rec', a.id, a.kind, a.created_at].join(':'), invite: true, rec: a, app_name: 'Recognizer', email: a.email, status: 'pending', created_at: a.created_at }));
    asks.forEach((a) => { if (prints.has(a.rec.kind)) later.delete(a.id); });
    requests = [...(d.activity || []), ...deleg.requests, ...invites, ...asks];
    paintDelegation();
    authcard.paint();
    await loadFeed(uid).catch(() => {});
    if (!user || user.id !== uid || seq !== activitySeq) return;
    activityReady = true;
    requests.forEach((r) => {
      if (r.status === 'pending' && !r.invite && !deadlines.has(r.id)) deadlines.set(r.id, Date.now() + (r.expires_in || 0) * 1000);
    });
    paintNotes();
  }

  function paintDelegation() {
    const sig = JSON.stringify([deleg.delegates, deleg.from, [...answering]]);
    if (sig === delSig) return;
    delSig = sig;
    const action = (label, id, accept) => {
      const b = el('button', 'note-btn gs-btn-dark', label);
      b.type = 'button';
      b.disabled = answering.has(id);
      b.addEventListener('click', () => answerDelegation(id, accept));
      return b;
    };
    const cross = (label, id) => {
      const b = action('', id, false);
      b.className = 'note-x';
      b.setAttribute('aria-label', label);
      const x = svgEl('svg', { viewBox: '0 0 24 24', width: 18, height: 18, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'aria-hidden': 'true' });
      x.appendChild(svgEl('path', { d: 'M6 6l12 12M18 6 6 18' }));
      b.appendChild(x);
      return b;
    };
    const line = (email, state, ...buttons) => {
      const row = el('div', 'row del-row');
      row.append(el('span', null, email), el('span', 'row-val empty', state), ...buttons);
      return row;
    };
    const group = (rows, empty) => {
      const box = el('div', 'grp');
      box.append(...(rows.length ? rows : [el('div', 'row opt', empty)]));
      return box;
    };
    $('delList').replaceChildren(
      el('p', 'set-sub', 'Your delegates'),
      group(deleg.delegates.map((d) => line(d.email, d.accepted ? '' : 'Pending', cross('Remove ' + d.email, d.id))), 'None'),
      el('p', 'set-sub', 'Delegated to you'),
      group(deleg.from.map((f) => (f.accepted
        ? line(f.email, '', cross('Leave ' + f.email, f.id))
        : line(f.email, '', action('Decline', f.id, false), action('Accept', f.id, true)))), 'None')
    );
  }

  async function answerDelegation(id, accept) {
    if (!user || answering.has(id)) return;
    answering.add(id);
    failures.delete(id);
    paintNotes();
    paintDelegation();
    const d = await rpc('delegation_answer', { p_id: id, p_accept: accept });
    answering.delete(id);
    if (d.error) {
      failures.set(id, d.error);
      toast(d.error);
    }
    await loadActivity();
    paintNotes();
    paintDelegation();
  }

  async function answerRecognizer(r, accept) {
    if (!user || answering.has(r.id)) return;
    const uid = user.id;
    const { id, kind } = r.rec;
    answering.add(r.id);
    failures.delete(r.id);
    paintNotes();
    let go = true;
    if (accept) {
      await prints.refresh();
      if (!user || user.id !== uid) return;
      if (!prints.has(kind)) {
        answering.delete(r.id);
        later.add(r.id);
        paintNotes();
        toast('Set up your ' + (kind === 'face' ? 'Faceprint' : 'Fingerprint') + ' first.');
        openSheet('identity');
        return;
      }
      go = await prints.confirm(kind);
    }
    if (go) {
      const { data, error } = await sb.rpc('recognizer_answer', { p_delegation: id, p_kind: kind, p_accept: accept });
      if (error || data) failures.set(r.id, error ? error.message : data);
    }
    answering.delete(r.id);
    if (!user || user.id !== uid) return;
    await loadActivity();
    paintNotes();
  }

  const delHint = $('delTo').placeholder;
  function delError(text) {
    const input = $('delTo');
    input.placeholder = text ? 'Error: ' + text : delHint;
    input.classList.toggle('err', !!text);
  }
  $('delTo').addEventListener('input', () => delError(''));

  $('delForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const to = $('delTo').value.trim();
    if (!to || $('delSend').disabled) return;
    $('delSend').disabled = true;
    if (await prints.gate()) {
      const { data, error } = await sb.rpc('delegation_invite', { p_to: to });
      $('delTo').value = '';
      delError(error ? 'Request failed' : data);
      await loadActivity();
    }
    $('delSend').disabled = false;
  });

  async function loadLog() {
    if (!sb || !user) return;
    const uid = user.id;
    const { data, error } = await sb.from('account_activity').select('label, created_at').order('id', { ascending: false }).limit(100);
    if (!user || user.id !== uid) return;
    const rows = (data || []).map((a) => {
      const row = el('div', 'row');
      row.append(el('span', null, a.label), el('span', 'row-val empty', stamp(a.created_at)));
      return row;
    });
    $('actList').replaceChildren(...(rows.length ? rows : [el('div', 'row opt', error ? "Couldn't load activity" : 'No activity yet')]));
  }

  function resetActivity() {
    activitySeq++;
    requests = [];
    notices = [];
    sample = null;
    details = {};
    deleg = noDelegation();
    delSig = null;
    $('delList').replaceChildren();
    $('delTo').value = '';
    delError('');
    feedAt = 0;
    activityReady = false;
    notesSig = null;
    deadlines.clear();
    $('actList').replaceChildren();
    answering.clear();
    later.clear();
    authcard.reset();
    failures.clear();
    paintNotes();
  }

  let revealed = false, flipping = false, turn = 0;
  async function holdPower() {
    const mine = ++turn;
    toggle.disabled = true;
    const running = heroSlide.getAnimations({ subtree: true }).filter((a) => a.transitionProperty);
    await Promise.allSettled(running.map((a) => a.finished));
    if (mine === turn) toggle.disabled = !revealed || !cardId || flipping;
  }
  function syncQr() {
    const on = revealed && cardActive && !!$('cardQr').firstChild;
    heroSlide.classList.toggle('qr-on', on);
    heroSlide.classList.toggle('lit', revealed && cardActive);
    $('cardQr').setAttribute('aria-hidden', String(!on));
    holdPower();
  }

  function showQr(text) {
    const box = $('cardQr');
    box.replaceChildren();
    try {
      const code = AuthoscaCard.qr(text);
      if (!code) return;
      const q = 3;
      const NS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', -q + ' ' + -q + ' ' + (code.n + q * 2) + ' ' + (code.n + q * 2));
      svg.setAttribute('shape-rendering', 'crispEdges');
      svg.setAttribute('aria-hidden', 'true');
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', code.d);
      p.setAttribute('fill', '#171b1a');
      svg.appendChild(p);
      box.appendChild(svg);
      syncQr();
    } catch (_) {}
  }

  async function loadCard() {
    if (!user) return;
    const uid = user.id;
    const d = await call('card');
    if (!user || user.id !== uid) return;
    if (d.error) {
      showQr(null);
      return;
    }
    cardId = d.card_id;
    showQr(d.card_id);
    setActive(d.status === 'enabled');
    await Promise.all([loadActivity(), loadProfile(), authcard.load()]);
  }

  async function refreshCode() {
    if (!user || !cardId) return;
    const uid = user.id;
    const d = await call('card');
    if (!user || user.id !== uid || d.error || d.card_id === cardId) return;
    cardId = d.card_id;
    showQr(cardId);
  }

  function setActive(on) {
    cardActive = on;
    toggle.setAttribute('aria-checked', String(on));
    syncQr();
  }

  async function flipCard() {
    if (!cardId) return;
    const next = !cardActive;
    const uid = user && user.id;
    flipping = true;
    setActive(next);
    const d = await call('set_status', { enabled: next });
    flipping = false;
    if (!user || user.id !== uid) return;
    if (d.error) setActive(!next);
    holdPower();
  }
  toggle.addEventListener('click', flipCard);

  let askLive = null;
  function startPolling() {
    stopPolling();
    askLive = sb.channel('asks:' + Date.now())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'signin_requests' }, (change) => {
        loadActivity();
        if (change.new && change.new.status === 'approved') refreshCode();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'delegation_pings' }, () => loadActivity())
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'account_activity' }, () => loadLog())
      .subscribe();
    timer = setInterval(() => {
      if (document.hidden) return;
      if (cardId) loadActivity();
      else loadCard();
      if (openName === 'profile') syncProviders();
    }, POLL_MS);
  }
  function stopPolling() {
    if (timer) clearInterval(timer);
    timer = null;
    if (askLive) sb.removeChannel(askLive);
    askLive = null;
  }

  document.addEventListener('visibilitychange', () => {
    armClose();
    if (!document.hidden && user) {
      refreshCode();
      loadActivity();
      loadDevices().catch(() => {});
    }
  });

  function paintAvatar(av, url) {
    const fallback = () => { const mark = new Image(); mark.className = 'mark'; mark.alt = ''; mark.src = 'resource/brand/trans/Dark.png'; av.replaceChildren(mark); };
    av.replaceChildren();
    if (typeof url === 'string' && /^(https:\/\/|data:image\/jpeg)/i.test(url)) {
      return new Promise((resolve) => {
        const img = new Image();
        img.alt = '';
        img.referrerPolicy = 'no-referrer';
        img.onload = resolve;
        img.onerror = () => { fallback(); resolve(); };
        img.src = url;
        av.appendChild(img);
      });
    }
    fallback();
    return Promise.resolve();
  }

  let lastAvatar = null;
  function paintHeader() {
    if (!user) return;
    const name = displayName();
    $('hdName').textContent = name;
    const url = pendingPhotos.avatar_url || (profile && profile.avatar_url) || oauthAvatar;
    const key = String(url);
    if (key !== lastAvatar) {
      lastAvatar = key;
      return paintAvatar($('avatar'), url);
    }
  }

  function render() {
    const meta = user.user_metadata || {};
    oauthAvatar = meta.avatar_url || meta.picture || null;
    profile = null;
    account = null;
    devices = null;
    prints.reset();
    openDevices.clear();
    paintDevices(false);
    lastAvatar = null;

    $('greet').textContent = greeting();
    cardId = null;
    toggle.disabled = true;
    showQr(null);
    setActive(false);
    try { muted = localStorage.getItem(muteKey()) === '1'; } catch (_) { muted = false; }
    paintNotify();
    resetActivity();
    let prov = '';
    try { prov = localStorage.getItem('authosca:prov:' + user.id); } catch (_) {}
    foldProviders(prov === '1', true);
    const providers = syncProviders(true);
    accountType = null;
    try { accountType = localStorage.getItem('authosca:type:' + user.id); } catch (_) {}
    paintType();
    const types = syncType();
    delete pendingPhotos.avatar_url;
    delete pendingPhotos.cover_url;
    loadFailed = false;
    showField(null);
    paintList();

    const name = displayName();
    $('hdName').textContent = name;
    lastAvatar = String(oauthAvatar);
    return Promise.allSettled([paintAvatar($('avatar'), oauthAvatar), providers, types]);
  }

  function apply(session) {
    if (session) {
      const isNew = !user || user.id !== session.user.id;
      user = session.user;
      if (isNew) {
        showSheet(null);
        showSplash();
        revealed = false;
        const painted = render();
        window.scrollTo(0, 0);
        const uid = user.id;
        place.start(uid);
        Promise.race([
          Promise.allSettled([
            loadCard(),
            painted,
            loadDevices(),
            loadLog(),
            Promise.race([place.ready(), wait(2500)]).then(() => AuthoscaMap.ready()),
            document.fonts && document.fonts.ready,
            wait(MIN_SPLASH),
          ]),
          wait(MAX_SPLASH),
        ]).then(() => {
          if (!user || user.id !== uid) return;
          hideSplash();
          setTimeout(() => { if (user && user.id === uid) { revealed = true; syncQr(); } }, 700);
        });
        startPolling();
      }
      body.classList.add('signed-in');
      if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
    } else {
      showSheet(null);
      user = null;
      profile = null;
      account = null;
      prints.reset();
      stopPolling();
      place.stop();
      resetActivity();
      hideSplash();
      body.classList.remove('signed-in');
      providerBtns.forEach((b) => { b.disabled = false; });
    }
    body.classList.remove('booting');
  }

  providerBtns.forEach((b) =>
    b.addEventListener('click', async () => {
      if (!sb) return;
      providerBtns.forEach((x) => { x.disabled = true; });
      try { localStorage.setItem('authosca:via', b.dataset.provider); } catch (_) {}
      const { error } = await sb.auth.signInWithOAuth({
        provider: b.dataset.provider,
        options: { redirectTo: location.origin + location.pathname, queryParams: b.dataset.provider === 'github' ? { prompt: 'select_account' } : {} },
      });
      if (error) providerBtns.forEach((x) => { x.disabled = false; });
    })
  );

  logoutBtn.addEventListener('click', async () => {
    logoutBtn.disabled = true;
    const app = $('app');
    app.classList.add('leaving');
    try {
      if (!reduceMotion()) await wait(200);
      document.querySelector('.gs').classList.add('entering');
      if (sb) await sb.auth.signOut();
      apply(null);
    } finally {
      app.classList.remove('leaving');
      logoutBtn.disabled = false;
    }
  });

  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    goingBack = false;
    providerBtns.forEach((b) => { b.disabled = false; });
  });

  buildList()
  buildAccountRows();

  if (sb) {
    sb.auth.onAuthStateChange((_event, session) => apply(session));
    sb.auth.getSession().then(({ data }) => apply(data.session));
  } else {
    apply(null);
  }
})();

(() => {
  'use strict';
  const KEY = 'authosca:prefs';
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: light)');
  const prefs = { theme: 'dark', accent: 'mono', vibration: 'on', motion: 'on', font: 'default', size: 'medium' };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY))); } catch (_) {}
  const GROUPS = [
    ['theme', 'Theme', ['light', 'dark', 'auto', 'system'], 'Auto is light from 6am to 6pm.'],
    ['accent', 'Accent', ['mono', 'blue', 'indigo', 'violet', 'pink', 'red', 'orange', 'amber', 'green', 'teal'], 'Colors buttons and switches.'],
    ['vibration', 'Vibration', ['on', 'off'], 'A short buzz when you tap.'],
    ['motion', 'Motion', ['on', 'off'], 'Turn off to stop animations.'],
    ['font', 'Font', ['default', 'inter', 'manrope', 'lora', 'atkinson'], 'Used across Authosca.'],
    ['size', 'Text size', ['small', 'medium', 'large'], 'Changes how big text appears.'],
  ];
  if (prefs.size === 'xl') prefs.size = 'large';
  if (['nunito', 'serif', 'system', 'mono'].includes(prefs.font)) prefs.font = prefs.font === 'serif' ? 'lora' : 'default';
  const label = (value) => (value === 'atkinson' ? 'Atkinson Hyperlegible' : value[0].toUpperCase() + value.slice(1));
  const lightNow = () => {
    if (prefs.theme === 'system') return system.matches;
    if (prefs.theme !== 'auto') return prefs.theme === 'light';
    const hour = new Date().getHours();
    return hour >= 6 && hour < 18;
  };
  const buzz = () => { if (prefs.vibration === 'on' && navigator.vibrate) navigator.vibrate(10); };
  function apply() {
    const theme = lightNow() ? 'light' : 'dark';
    root.dataset.theme = theme;
    GROUPS.slice(1).forEach(([key]) => { root.dataset[key] = prefs[key]; });
    document.querySelector('meta[name="theme-color"]').content = theme === 'light' ? '#f3f2f0' : '#101211';
    document.querySelector('meta[name="color-scheme"]').content = theme;
    document.querySelector('link[rel="icon"]').href = 'resource/brand/trans/' + (theme === 'light' ? 'Light' : 'Dark') + '.png';
    document.querySelectorAll('[data-pref]').forEach((b) => b.setAttribute('aria-pressed', String(prefs[b.dataset.pref] === b.dataset.value)));
    document.querySelectorAll('[data-now]').forEach((n) => { n.textContent = n.dataset.now === 'vibration' && !navigator.vibrate ? 'Not supported' : label(prefs[n.dataset.now]); });
  }
  let turning = false;
  function eclipse(toLight) {
    const layer = document.createElement('div');
    layer.className = toLight ? 'dusk dawn' : 'dusk';
    layer.setAttribute('role', 'status');
    layer.setAttribute('aria-label', toLight ? 'Switching to light' : 'Switching to dark');
    layer.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><mask id="duskMask"><rect x="-60" y="-60" width="240" height="240" fill="#fff"/><circle class="dusk-shade" cx="60" cy="60" r="31"/></mask><circle class="dusk-corona" cx="60" cy="60" r="31"/><path class="dusk-rays" d="M60 8v12M60 100v12M8 60h12M100 60h12M23 23l9 9M88 88l9 9M97 23l-9 9M32 88l-9 9"/><circle class="dusk-body" cx="60" cy="60" r="30" mask="url(#duskMask)"/></svg>';
    turning = true;
    document.body.append(layer);
    setTimeout(apply, 1500);
    setTimeout(() => { layer.remove(); turning = false; }, 3500);
  }
  function watch() {
    const light = lightNow();
    if (turning || document.hidden || root.dataset.theme === (light ? 'light' : 'dark')) return;
    const still = root.dataset.motion === 'off' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefs.theme !== 'auto' || still || root.classList.contains('splash-on')) apply();
    else eclipse(light);
  }
  function choose(key, value) {
    if (prefs[key] === value) return;
    prefs[key] = value;
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (_) {}
    apply();
    if (key === 'vibration') buzz();
    const sb = window.AUTHOSCA && window.AUTHOSCA.sb;
    if (sb) sb.rpc('log_preference', { item: key === 'size' ? 'text size' : key }).then(() => {}, () => {});
  }
  function build() {
    const sheet = document.getElementById('personalizeSheet');
    if (!sheet) return;
    const make = (tag, cls, text) => {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text) node.textContent = text;
      if (tag === 'button') node.type = 'button';
      return node;
    };
    const body = make('div', 'sheet-body pz');
    const list = make('div');
    const view = make('div', 'ask');
    const title = make('h3');
    const hint = make('p', 'ask-hint');
    const options = make('div');
    const find = (key) => GROUPS.find((group) => group[0] === key);
    function show(key) {
      list.hidden = !!key;
      view.hidden = !key;
      body.scrollTop = 0;
      if (!key) return;
      const [, name, values, about] = find(key);
      title.textContent = name;
      options.className = key === 'accent' ? 'chips' : 'grp';
      hint.textContent = about;
      options.replaceChildren(...values.map((value) => {
        const accent = key === 'accent';
        const b = make('button', accent ? 'pz-dot' : 'row opt', accent ? '' : label(value));
        if (accent) {
          b.dataset.accent = value;
          b.setAttribute('aria-label', label(value));
        }
        b.dataset.pref = key;
        b.dataset.value = value;
        b.addEventListener('click', () => choose(key, value));
        return b;
      }));
      apply();
    }
    [['theme', 'accent'], ['font', 'size'], ['vibration', 'motion']].forEach((keys) => {
      const card = make('div', 'grp');
      keys.forEach((key) => {
        const row = make('button', 'row');
        const value = make('span', 'row-val');
        value.dataset.now = key;
        row.append(make('span', null, find(key)[1]), value);
        row.disabled = key === 'vibration' && !navigator.vibrate;
        row.addEventListener('click', () => {
          history.pushState({ ...history.state, pref: key }, '');
          show(key);
        });
        card.append(row);
      });
      list.append(card);
    });
    window.addEventListener('popstate', () => show(history.state && history.state.pref));
    view.append(title, hint, options);
    body.append(list, view);
    sheet.append(body);
    show(null);
    apply();
  }
  apply();
  document.addEventListener('DOMContentLoaded', build);
  document.addEventListener('click', (e) => { if (e.target.closest('button, a, summary')) buzz(); });
  document.addEventListener('visibilitychange', watch);
  system.addEventListener('change', apply);
  setInterval(watch, 1000);
})();
