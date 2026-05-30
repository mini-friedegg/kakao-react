# new-kakao-react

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
  reactionId: reactionId(o),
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
  reactionId: reactionId,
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

### 공감 검색

키워드로 사용 가능한 공감 이모티콘을 검색합니다.

```javascript
const res = await client.search("엄지척");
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

## Github Issue
이 라이브러리를 사용하는 중 문제가 발생했거나 질문이 생겼다면
https://github.com/mini-friedegg/new-kakao-react/issues 에 남겨주세요


