const Request = require("../request/client");
const { generateHeader, processError } = require("../util");

const BASE_URL = "https://talk-pilsner.kakao.com/emoticon/chat/rx";
const requestClient = new Request();

function parseReactionItems(reactionItems) {
  return (reactionItems || []).map((item) => ({
    reactionId: item.o,
    kind: item.k,
    name: item.a?.ko,
    tagIds: item.mTagIds || [],
  }));
}

function parseQuickbarTag(entry) {
  const tag = entry?.tag || entry || {};
  return {
    tagId: tag.tagId,
    tagName: tag.tagName,
    items: parseReactionItems(tag.reactionItems),
  };
}

class ReactService {
  constructor(accessToken, deviceUUID) {
    this.accessToken = accessToken;
    this.deviceUUID = deviceUUID;
  }

  async getAvailableReactions({ plus = false, plusRevision = 0, plusActive = false } = {}) {
    const query = new URLSearchParams({
      plusRevision: plusRevision.toString(),
      plusActive: plusActive.toString(),
    });
    const path = plus ? "plus/views/reaction-picker" : `views/reaction-picker?${query}`;

    const res = await requestClient.request(`${BASE_URL}/${path}`, {
      method: "GET",
      headers: generateHeader(this.accessToken, this.deviceUUID),
    });

    if (res.status !== 200) {
      return {
        success: false,
        error: processError(res.status, {
          401: "accessToken or deviceUUID does not match",
        }),
      };
    }

    const result = JSON.parse(res.body);
    return {
      success: true,
      data: {
        title: result?.basic?.title,
        items: parseReactionItems(result?.basic?.reactionItems),
        categories: (result?.categories || []).map(({ reactionItems, ...category }) => ({
          ...category,
          items: parseReactionItems(reactionItems),
        })),
        suggestedTags: result?.suggestedTags || [],
      },
    };
  }

  async getQuickbar(tagIds, { plus = false } = {}) {
    const tags = (Array.isArray(tagIds) ? tagIds.join(",") : tagIds ?? "").toString();
    const path = plus ? "plus/views/reaction-quickbar" : "views/reaction-quickbar";

    const res = await requestClient.request(`${BASE_URL}/${path}?${new URLSearchParams({ tagIds: tags })}`, {
      method: "GET",
      headers: generateHeader(this.accessToken, this.deviceUUID),
    });

    if (res.status !== 200) {
      return {
        success: false,
        error: processError(res.status, {
          401: "accessToken or deviceUUID does not match",
        }),
      };
    }

    const result = JSON.parse(res.body);
    return {
      success: true,
      data: {
        tags: (result?.tags || []).map(parseQuickbarTag),
        defaultTags: (result?.defaultTags || []).map(parseQuickbarTag),
        intervalSeconds: result?.intervalSeconds,
      },
    };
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

  async search(q, { plus = false } = {}) {
    const path = plus ? "plus/views/reactions/instant-search" : "views/reactions/instant-search";

    const res = await requestClient.request(`${BASE_URL}/${path}`, {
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
