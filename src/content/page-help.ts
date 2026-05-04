export const PAGE_HELP = {
  home: {
    title: 'Home',
    message: 'Use Scan, Find, Items, and Food from the footer for the fastest paths. Home is your dashboard for quick actions.'
  },
  scan: {
    title: 'Scan',
    message: 'Choose Find Item, Find Location, or Assign. For Assign, scan item first, then scan location to link it. In Manual for Find Item/Location, you can type starting barcode digits.'
  },
  find: {
    title: 'Find',
    message: 'Type an item name or tag. Use All or Food scope chips to narrow results faster. In Food scope, tap a result to open Food detail directly.'
  },
  items: {
    title: 'Items',
    message: 'Manage regular household items and locations from one place. Use the view chips to switch quickly.'
  },
  add: {
    title: 'Add',
    message: 'Use Add Item for item info and Add Location for container setup. Keep names and barcodes simple and consistent.'
  },
  boxes: {
    title: 'Locations',
    message: 'Open any location to see its contents. Use Add Location to create a new storage location.'
  },
  food: {
    title: 'Food',
    message: 'Track food quantities by batch, watch expiry dates, and prioritize expired or low-stock items.'
  },
  foodItem: {
    title: 'Food Item',
    message: 'Add stock batches with optional expiry, consume/discard quantities, and manage low-stock threshold.'
  },
  itemDetail: {
    title: 'Item Detail',
    message: 'View barcode, primary location, and all assigned locations. You can set primary, remove a location, or scan to assign.'
  },
  boxDetail: {
    title: 'Location Detail',
    message: 'View location barcode/details and all items in this location. Add items quickly from this screen.'
  },
  itemForm: {
    title: 'Item Form',
    message: 'Fill required fields, then tap Save in the top-right corner. Add tags if you want better text search.'
  },
  boxForm: {
    title: 'Location Form',
    message: 'Location name and barcode are required. Tap Save in the top-right corner when done.'
  },
  settings: {
    title: 'Settings',
    message: 'Manage scan feedback, backup export/import, and privacy controls. All data remains local on device.'
  },
  help: {
    title: 'How to Use',
    message: 'This page summarizes the fastest workflows. You can always come back here from Settings.'
  }
} as const;
