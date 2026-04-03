import { z } from "zod";
import { fetchFromApi, ApiError, ValidationError } from "@/api/client";

const TestSchema = z.object({
  id: z.number(),
  name: z.string(),
});

describe("fetchFromApi", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns parsed data on success", async () => {
    const mockData = { id: 1, name: "bulbasaur" };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      }),
    );

    const result = await fetchFromApi("/pokemon/1", TestSchema);
    expect(result).toEqual(mockData);
  });

  it("calls correct URL for relative paths", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: 1, name: "bulbasaur" }),
    });
    vi.stubGlobal("fetch", mockFetch);

    await fetchFromApi("/pokemon/1", TestSchema);
    expect(mockFetch).toHaveBeenCalledWith("https://pokeapi.co/api/v2/pokemon/1");
  });

  it("uses full URL when path starts with http", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: 1, name: "bulbasaur" }),
    });
    vi.stubGlobal("fetch", mockFetch);

    await fetchFromApi("https://custom.api/data", TestSchema);
    expect(mockFetch).toHaveBeenCalledWith("https://custom.api/data");
  });

  it("throws ApiError on 404", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        statusText: "Not Found",
      }),
    );

    await expect(fetchFromApi("/pokemon/999999", TestSchema)).rejects.toThrow(
      ApiError,
    );

    try {
      await fetchFromApi("/pokemon/999999", TestSchema);
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).status).toBe(404);
      expect((error as ApiError).message).toContain("Not Found");
    }
  });

  it("throws ApiError on 500", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        statusText: "Internal Server Error",
      }),
    );

    await expect(fetchFromApi("/pokemon/1", TestSchema)).rejects.toThrow(
      ApiError,
    );
  });

  it("throws ValidationError on invalid response shape", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ unexpected: "data" }),
      }),
    );

    await expect(fetchFromApi("/pokemon/1", TestSchema)).rejects.toThrow(
      ValidationError,
    );

    try {
      await fetchFromApi("/pokemon/1", TestSchema);
    } catch (error) {
      expect(error).toBeInstanceOf(ValidationError);
      expect((error as ValidationError).message).toBe(
        "Unexpected API response shape",
      );
      expect((error as ValidationError).issues.length).toBeGreaterThan(0);
    }
  });
});
