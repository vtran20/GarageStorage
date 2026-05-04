export const TAB_ROUTES = [
  {
    key: 'home',
    path: '/home',
    label: 'Home'
  },
  {
    key: 'scan',
    path: '/scan',
    label: 'Scan'
  },
  {
    key: 'find',
    path: '/find',
    label: 'Find'
  },
  {
    key: 'items',
    path: '/items',
    label: 'Items'
  },
  {
    key: 'food',
    path: '/food',
    label: 'Food'
  }
] as const;

export const APP_ROUTES = {
  tabs: {
    home: '/home',
    scan: '/scan',
    find: '/find',
    items: '/items',
    food: '/food'
  },
  find: (params?: { q?: string; scope?: 'all' | 'food' }) => {
    const query = new URLSearchParams();

    if (params?.q) {
      query.set('q', params.q);
    }

    if (params?.scope) {
      query.set('scope', params.scope);
    }

    const raw = query.toString();
    return raw ? `/find?${raw}` : '/find';
  },
  items: (params?: { view?: 'items' | 'locations' }) => {
    const query = new URLSearchParams();

    if (params?.view) {
      query.set('view', params.view);
    }

    const raw = query.toString();
    return raw ? `/items?${raw}` : '/items';
  },
  scan: (params?: { mode?: 'item' | 'box' | 'assign'; itemId?: string; intent?: 'food-stock' }) => {
    const query = new URLSearchParams();

    if (params?.mode) {
      query.set('mode', params.mode);
    }

    if (params?.itemId) {
      query.set('itemId', params.itemId);
    }

    if (params?.intent) {
      query.set('intent', params.intent);
    }

    const raw = query.toString();
    return raw ? `/scan?${raw}` : '/scan';
  },
  food: '/food',
  foodDetail: (itemId: string) => `/food/${itemId}`,
  itemDetail: (itemId: string) => `/items/${itemId}`,
  itemEdit: (params?: { itemId?: string; barcode?: string; boxId?: string }) => {
    const query = new URLSearchParams();

    if (params?.itemId) {
      query.set('itemId', params.itemId);
    }

    if (params?.barcode) {
      query.set('barcode', params.barcode);
    }

    if (params?.boxId) {
      query.set('boxId', params.boxId);
    }

    const raw = query.toString();
    return raw ? `/items/edit?${raw}` : '/items/edit';
  },
  boxDetail: (boxId: string) => `/boxes/${boxId}`,
  boxEdit: (params?: { boxId?: string; barcode?: string }) => {
    const query = new URLSearchParams();

    if (params?.boxId) {
      query.set('boxId', params.boxId);
    }

    if (params?.barcode) {
      query.set('barcode', params.barcode);
    }

    const raw = query.toString();
    return raw ? `/boxes/edit?${raw}` : '/boxes/edit';
  },
  settings: '/settings',
  help: '/help'
} as const;
