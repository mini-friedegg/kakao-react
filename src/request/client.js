class Request {
  request(url, options = {}) {
    if (!url) throw new Error("URL required");

    const method = (options.method || "get").toLowerCase();

    if (typeof fetch !== "undefined") {
      return this.requestFetch(url, method, options);
    }

    throw new Error("Fetch API is not available in this runtime");
  }

  async requestFetch(url, method, options) {
    let body;
    if (options.body !== undefined) {
      body = typeof options.body === "string" ? options.body : JSON.stringify(options.body);
    }

    const res = await fetch(url, {
      method: method.toUpperCase(),
      headers: options.headers,
      body,
    });

    const text = await res.text();

    return {
      status: res.status,
      body: text,
      headers: res.headers,
    };
  }
}

module.exports = Request;
