const Request = require("../request/client");
const { generateHeader, processError } = require("../util");

const BASE_URL = "https://talk-pilsner.kakao.com/emoticon/chat/rx";
const requestClient = new Request();

class ReactService {
  constructor(accessToken, deviceUUID) {
    this.accessToken = accessToken;
    this.deviceUUID = deviceUUID;
  }

  async add({ chatId, logId, reactionId, linkId }) {
    return this.#react({ chatId, logId, reactionId, action: "add", linkId });
  }

  async remove({ chatId, logId, reactionId, linkId }) {
    return this.#react({ chatId, logId, reactionId, action: "remove", linkId });
  }

  async member(chatId, logId, linkId) {
    const formBody = new URLSearchParams({
      chatId: chatId?.toString() || "",
      logId: logId?.toString() || "",
      ...(linkId ? { linkId: linkId.toString() } : {}),
    }).toString();

    const res = await requestClient.request(`${BASE_URL}/log-details`, {
      method: "POST",
      headers: generateHeader(this.accessToken, this.deviceUUID, "form"),
      body: formBody,
    });

    if (res.status === 200) {
      const result = JSON.parse(res.body);
      const parsed = result.details.map((item) => ({
        reactionId: item.o,
        userIds: item.u,
      }));
      return { success: true, data: parsed };
    }

    return {
      success: false,
      error: processError(res.status, {
        400: "linkId is null or invalid",
        401: "accessToken or deviceUUID does not match",
        403: "chatId is null or invalid",
      }),
    };
  }

  async search(q) {
    const res = await requestClient.request(`${BASE_URL}/views/reactions/instant-search`, {
      method: "POST",
      headers: generateHeader(this.accessToken, this.deviceUUID),
      body: {
        q,
        sessionId: crypto.randomUUID(),
        sequence: 1,
      },
    });

    if (res.status !== 200) {
      return { success: false, error: "accessToken or deviceUUID does not match" };
    }

    const result = JSON.parse(res.body);
    return { success: true, data: result?.results };
  }

  async #getRevision(chatId, logId, linkId) {
    const requestBody = {
      chatId: chatId?.toString(),
      logIds: [logId?.toString()],
    };

    if (linkId) requestBody.linkId = linkId.toString();

    const res = await requestClient.request(`${BASE_URL}/log-extras`, {
      method: "POST",
      headers: generateHeader(this.accessToken, this.deviceUUID),
      body: requestBody,
    });

    if (res.status === 200) {
      const result = JSON.parse(res.body);
      const revision = result?.logExtras?.[logId]?.revision;
      return { success: true, data: { revision: revision.toString() } };
    }

    return {
      success: false,
      error: processError(res.status, {
        400: "chatId is null or invalid",
        401: "accessToken or deviceUUID does not match",
      }),
    };
  }

  async #react({ chatId, logId, reactionId, action = "add", linkId }) {
    
    const revisionData = await this.#getRevision(chatId, logId, linkId);
    if (!revisionData.success) return revisionData;

    const revision = revisionData.data?.revision;
    const requestBody = {
      chatId: chatId?.toString(),
      logId: logId?.toString(),
      revision,
      reactions: {
        [action]: [
          {
            k: 2,
            o: reactionId.toString(),
          },
        ],
      },
      tag: `${action}_${Date.now()}`,
    };

    if (linkId) requestBody.linkId = linkId.toString();

    const res = await requestClient.request(`${BASE_URL}/do`, {
      method: "POST",
      headers: generateHeader(this.accessToken, this.deviceUUID),
      body: requestBody,
    });

    if (res.status !== 200) {
      return {
        success: false,
        error: processError(res.status, {
          400: "reactionId is null or invalid",
          401: "accessToken or deviceUUID does not match",
        }),
      };
    }

    return { success: true, data: { revision } };
  }
}

module.exports = ReactService;
