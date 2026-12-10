# kakao-react

> 카카오톡 **26.4.1** 버전 이후부터 새롭게 추가된 공감을 할 수 있는 모듈입니다.

---

## 설치

```bash
npm install kakao-react
```

---

## 빠른 시작

```javascript
const { reactService } = require("kakao-react");

const client = new reactService("accessToken", "deviceUUID");
```

---

## 사용법

### 공감 추가

```javascript
const res = await client.add({
  chatId: chatId,
  logId: logId,
  reactionId: reactionId //o,
  linkId: linkId // 오픈채팅만
});
```

**응답**
```json
{
  "success": true,
  "data": { "revision": "..." }
}
```
| 필드 | 설명 |
|------|------|
| `revision ` | 같은 logId에 대해 공감 상태가 바뀔 때 업데이트되는 값 (처음은 0, 이후 추가/변경되면 값이 달라짐) |

> remove() 메서드도 똑같습니다.

---

### 공감 제거

```javascript
const res = await client.remove({
  chatId: chatId,
  logId: logId,
  reactionId: reactionId //o,
  linkId: linkId // 오픈채팅만
});
```

**응답**
```json
{
  "success": true,
  "data": { "revision": "..." }
}
```


---

### 공감 사용자 userId 조회

```javascript
const res = await client.member(chatId, logId, linkId //오픈채팅만);
```

**응답**
```json
{
  "success": true,
  "data": [
    {
      "reactionId": reactionId,
      "userIds": [userId]
    }
  ]
}
```

---

### 사용 가능한 공감 목록

현재 계정에서 쓸 수 있는 공감 목록을 가져옵니다. 이모티콘 플러스 계정은 `plus: true`로 보유한 미니 이모티콘 카테고리까지 받을 수 있습니다.

```javascript
const res = await client.getAvailableReactions();
const plusRes = await client.getAvailableReactions({ plus: true });
```

| 옵션 | 기본값 | 설명 |
|------|--------|------|
| `plus` | `false` | `true`면 플러스 전용 엔드포인트(`plus/views/reaction-picker`)로 조회합니다. 플러스 계정이면 이 값을 씁니다. |
| `plusRevision` | `0` | 일반 엔드포인트의 `plusRevision` 쿼리 값입니다. |
| `plusActive` | `false` | 일반 엔드포인트의 `plusActive` 쿼리 값입니다. |

> `plus: true`일 때는 카카오톡 앱과 동일하게 쿼리 없이 요청합니다. `plusRevision` / `plusActive`는 일반 엔드포인트에서만 쓰입니다.

**응답**
```json
{
  "success": true,
  "data": {
    "title": "기본",
    "items": [
      { "reactionId": "1200509_029", "kind": 2, "name": "사랑", "tagIds": [] },
      { "reactionId": "1200509_021", "kind": 2, "name": "엄지척", "tagIds": [] }
    ],
    "categories": [],
    "suggestedTags": []
  }
}
```

| 필드 | 설명 |
|------|------|
| `title` | 기본 섹션 이름 |
| `items` | 기본 공감 목록 (`reactionId`, `kind`, `name`, `tagIds`) |
| `categories` | 플러스 보유 카테고리 (`title`, `lightAnchorIcon`, `darkAnchorIcon`, `items`) |
| `suggestedTags` | 추천 태그 (`[{ name }]`, 없으면 `[]`) |

> `items`와 `categories[].items`의 `reactionId`는 `add()` / `remove()`의 `reactionId`로 그대로 사용합니다.

**플러스 응답 예시** (`categories` 부분)
```json
{
  "success": true,
  "data": {
    "title": "기본",
    "items": [],
    "categories": [
      {
        "title": "내 미니 이모티콘",
        "lightAnchorIcon": "https://...",
        "darkAnchorIcon": "https://...",
        "items": [
          { "reactionId": "7590123_001", "kind": 2, "name": "콩이", "tagIds": [156] }
        ]
      }
    ],
    "suggestedTags": [ { "name": "하트" } ]
  }
}
```

---

### 빠른 공감

메시지를 길게 눌렀을 때 뜨는 태그별 빠른 공감 목록입니다.

```javascript
const res = await client.getQuickbar(2);
const plusRes = await client.getQuickbar([2, 22], { plus: true });
```

| 옵션 | 기본값 | 설명 |
|------|--------|------|
| `tagIds` | - | 태그 ID 또는 ID 배열 (콤마로 합쳐서 전송) |
| `plus` | `false` | `true`면 `plus/views/reaction-quickbar`로 조회합니다. |

**응답**
```json
{
  "success": true,
  "data": {
    "tags": [],
    "defaultTags": [
      {
        "tagId": 2,
        "tagName": "하트",
        "items": [
          { "reactionId": "1200509_028", "kind": 2, "name": "손하트", "tagIds": [2, 81] }
        ]
      }
    ],
    "intervalSeconds": 43200
  }
}
```

---

### 공감 검색

키워드로 사용 가능한 공감 이모티콘을 검색합니다. `plus: true`면 플러스 검색 엔드포인트(`plus/views/reactions/instant-search`)를 씁니다.

```javascript
const res = await client.search("엄지척");
const plusRes = await client.search("콩이", { plus: true });
```

**응답**
```json
{
  "success": true,
  "data": [
    {
      "mTagIds": [22],
      "k": 2,
      "o": "1200281_009",
      "a": { "ko": "손" },
      "productTier": "EMBEDDED"
    },
    {
      "mTagIds": [22],
      "k": 2,
      "o": "1200282_026",
      "a": { "ko": "엄지척" },
      "productTier": "EMBEDDED"
    },
    {
      "mTagIds": [156],
      "k": 2,
      "o": "1200509_023",
      "a": { "ko": "알겠어요" },
      "productTier": "BASIC"
    }
  ]
}
```

| 필드 | 설명 |
|------|------|
| `o` | 공감 ID (`reactionId`에 사용) |
| `k` | 공감 타입 (2로 고정) |

> 검색 결과의 o값은 `add()` / `remove()` 메서드의 `reactionId`로 사용됩니다.

---

## 라이선스
MIT

## 업데이트 로그

- `getAvailableReactions` 추가 (플러스 계정 `plus: true` 지원)
- `getQuickbar` 추가 (플러스 계정 `plus: true` 지원)
- `search(q, { plus })` 플러스 검색 지원

## Github Issue
이 라이브러리를 사용하는 중 문제가 발생했거나 질문이 생겼다면
https://github.com/mini-friedegg/kakao-react/issues 에 남겨주세요


