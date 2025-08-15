type FetchProps = {
  url: string;
  method?: 'GET' | 'POST';
};

export abstract class ApiFetch {

  protected proxifiedApiUrl = '';
  protected apiCoreUrl = '';

  constructor () {
    const proxifiedApiUrl = process.env.NEXT_PUBLIC_API_CORE_PROXIFIED_URL;
    if (!proxifiedApiUrl) {
      console.error('|WzDGATpS0R|', 'proxified url is not defined');
      throw new Error('proxified url is not defined');
    }

    this.proxifiedApiUrl = proxifiedApiUrl;
  }

  public getApiCoreUrl () {
    return this.apiCoreUrl;
  }

  async fetchJson ({ url, method = 'GET' }: FetchProps) {
    const result = await fetch(url, { method });
    const json = await result.json();

    return { ok: result.ok, json };
  }

}

