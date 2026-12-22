/* eslint-disable react-refresh/only-export-components */
import { ReactElement, ReactNode, useState } from "react";
import {
  render as rtlRender,
  renderHook as rtlRenderHook,
  type RenderHookOptions,
  type RenderOptions,
} from "@testing-library/react";
import { afterEach } from "vitest";
import { ThemeProvider } from "@mui/material/styles";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Token from "../services/token";
import { useFilterStore } from "../stores/useFilterStore";
import { useGraphStore } from "../stores/useGraphStore";
import { useNotificationStore } from "../stores/useNotificationStore";
import { useUIStore } from "../stores/useUIStore";
import { getTheme } from "../theme";

export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false },
    },
  });

export interface TestProviderOptions {
  route?: string;
  queryClient?: QueryClient;
  router?: "browser" | "memory" | false;
}

type TestRenderOptions = Omit<RenderOptions, "wrapper"> & TestProviderOptions;
type TestRenderHookOptions<Props> = Omit<RenderHookOptions<Props>, "wrapper"> &
  TestProviderOptions;

const theme = getTheme(true);

const AllTheProviders = ({
  children,
  route,
  router,
  initialQueryClient,
}: {
  children: ReactNode;
  route?: string;
  initialQueryClient?: QueryClient;
  router?: "browser" | "memory" | false;
}) => {
  const [queryClient] = useState(
    () => initialQueryClient ?? createTestQueryClient(),
  );
  const routedChildren =
    router === false ? (
      children
    ) : route || router === "memory" ? (
      <MemoryRouter initialEntries={[route ?? "/"]}>{children}</MemoryRouter>
    ) : (
      <BrowserRouter>{children}</BrowserRouter>
    );

  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>{routedChildren}</ThemeProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
};

const customRender = (ui: ReactElement, options: TestRenderOptions = {}) => {
  const { route, queryClient, router, ...renderOptions } = options;
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <AllTheProviders
      route={route}
      router={router}
      initialQueryClient={queryClient}
    >
      {children}
    </AllTheProviders>
  );

  return rtlRender(ui, { wrapper: Wrapper, ...renderOptions });
};

export const renderHookWithProviders = <Result, Props = undefined>(
  callback: (initialProps: Props) => Result,
  options: TestRenderHookOptions<Props> = {},
) => {
  const { route, queryClient, router, ...renderOptions } = options;
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <AllTheProviders
      route={route}
      router={router}
      initialQueryClient={queryClient}
    >
      {children}
    </AllTheProviders>
  );

  return rtlRenderHook(callback, { wrapper: Wrapper, ...renderOptions });
};

interface ResettableStore {
  getInitialState?: () => unknown;
  setState?: (state: unknown, replace?: boolean) => void;
}

const resetStore = (store: unknown) => {
  const candidate = store as ResettableStore;
  if (candidate.getInitialState && candidate.setState) {
    candidate.setState(candidate.getInitialState(), true);
  }
};

export const resetTestState = () => {
  const token = Token as Partial<typeof Token>;
  token.clearToken?.();
  resetStore(useFilterStore);
  resetStore(useGraphStore);
  resetStore(useNotificationStore);
  resetStore(useUIStore);

  if (typeof window !== "undefined") {
    window.localStorage.clear();
    window.sessionStorage.clear();
  }
};

afterEach(resetTestState);

export * from "@testing-library/react";
export { customRender as render };
