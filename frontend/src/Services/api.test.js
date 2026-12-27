import { api, apiRequest, buildUrl, getAuthToken, setAuthToken } from "./api";

describe("api service", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
    setAuthToken(null);
  });

  afterEach(() => {
    global.fetch = originalFetch;
    setAuthToken(null);
  });

  it("builds URLs cleanly without losing base path", () => {
    expect(buildUrl("/accounts/user/")).toBe("/api/accounts/user/");
    expect(buildUrl("accounts/login/")).toBe("/api/accounts/login/");
    expect(buildUrl("https://example.com/health")).toBe(
      "https://example.com/health"
    );
  });

  it("uppercases HTTP method and sets/clears Authorization header", async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      text: async () => JSON.stringify({ id: 1, progress: 0 }),
    });

    setAuthToken("abc123");
    expect(getAuthToken()).toBe("abc123");

    const data = await apiRequest("patch", "/dictionary/1/", { progress: 0 });
    expect(data).toEqual({ id: 1, progress: 0 });
    expect(global.fetch).toHaveBeenCalledWith("/api/dictionary/1/", {
      method: "PATCH",
      headers: {
        Accept: "application/json",
        Authorization: "Token abc123",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ progress: 0 }),
    });

    setAuthToken(null);
    expect(getAuthToken()).toBeNull();
    await api.get("accounts/user/");
    expect(global.fetch).toHaveBeenLastCalledWith("/api/accounts/user/", {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });
  });

  it("handles empty 204 No Content responses", async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      text: async () => "",
    });

    const result = await api.delete("/dictionary/1/");
    expect(result).toBeNull();
    expect(global.fetch).toHaveBeenCalledWith("/api/dictionary/1/", {
      method: "DELETE",
      headers: {
        Accept: "application/json",
      },
    });
  });

  it("rejects non-2xx responses with status and parsed body", async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 400,
      text: async () => JSON.stringify({ email: ["already exists"] }),
    });

    await expect(
      api.post("accounts/registration/", { email: "test@example.com" })
    ).rejects.toMatchObject({
      message: "Request failed with status code 400",
      response: {
        status: 400,
        data: { email: ["already exists"] },
      },
    });
  });
});
