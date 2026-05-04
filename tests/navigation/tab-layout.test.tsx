import { APP_ROUTES, TAB_ROUTES } from '@/navigation/routes';

describe('tab layout route map', () => {
  it('exposes exactly five primary footer tabs in expected order', () => {
    expect(TAB_ROUTES.map((tab) => tab.key)).toEqual(['home', 'scan', 'find', 'items', 'food']);
    expect(TAB_ROUTES.map((tab) => tab.path)).toEqual(['/home', '/scan', '/find', '/items', '/food']);
  });

  it('uses clean route contracts without legacy add/boxes tab aliases', () => {
    const tabPaths = TAB_ROUTES.map((tab) => tab.path as string);
    expect(APP_ROUTES.tabs.find).toBe('/find');
    expect(APP_ROUTES.tabs.items).toBe('/items');
    expect(APP_ROUTES.tabs.food).toBe('/food');
    expect(APP_ROUTES.food).toBe('/food');
    expect(tabPaths).not.toContain('/search');
  });
});
