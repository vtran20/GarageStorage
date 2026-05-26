const mockRouter = {
  push: jest.fn(),
  replace: jest.fn(),
  back: jest.fn(),
  canGoBack: jest.fn(() => false),
  setParams: jest.fn()
};

jest.mock('expo-router', () => {
  const React = require('react');

  const Tabs = ({ children }: { children: React.ReactNode }) => React.createElement(React.Fragment, null, children);
  Tabs.Screen = ({ children }: { children?: React.ReactNode }) =>
    React.createElement(React.Fragment, null, children);

  const Stack = ({ children }: { children: React.ReactNode }) => React.createElement(React.Fragment, null, children);
  Stack.Screen = ({ children }: { children?: React.ReactNode }) =>
    React.createElement(React.Fragment, null, children);

  return {
    router: mockRouter,
    useLocalSearchParams: jest.fn(() => ({})),
    usePathname: jest.fn(() => '/home'),
    Tabs,
    Stack,
    Redirect: () => null
  };
});

jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  return {
    Ionicons: ({ name, size, color }: { name: string; size?: number; color?: string }) =>
      React.createElement('Icon', { name, size, color })
  };
});

jest.mock('expo-image-manipulator', () => ({
  SaveFormat: { JPEG: 'jpeg' },
  manipulateAsync: jest.fn(async () => ({
    uri: 'file://cache/optimized.jpg',
    width: 1024,
    height: 768
  }))
}));

beforeEach(() => {
  jest.clearAllMocks();
});
