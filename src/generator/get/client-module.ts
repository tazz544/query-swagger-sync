import { prependGeneratedBanner } from "../banner.js";
import type { GeneratedBannerOptions } from "../banner.js";

export function generateClientModule(
  baseUrl: string,
  options: GeneratedBannerOptions = {},
): string {
  const body = `import axios from "axios";

export const apiClient = axios.create({
  baseURL: ${JSON.stringify(baseUrl)},
});
`;

  return prependGeneratedBanner(body, options);
}
