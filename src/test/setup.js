// Runs before every test file
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { globalThis.localStorage?.clear(); vi.useRealTimers(); vi.restoreAllMocks(); });
