# new-kakao-react (V1.0.0)

카카오톡 26.4.1. 버전부터 새로 추가 된 공감 모듈


```javascript
const { reactService } = require("new-kakao-react");
```

## 사용법

### 1. 클라이언트 생성

```javascript
const { reactService } = require("new-kakao-react");

const client = new reactService(
  "accessToken",
  "deviceUUID"
);
```

### 2. 공감 추가

```javascript
const res = await client.add({
  chatId: "",
  logId: "",
  reactionId: "", 
  linkId: "" //  오픈채팅만 (사실 없어도 되기는 함)
});

// 응답값:
// { success: true, data: { revision: "..." } }
```

### 3. 공감 제거

```javascript
const res = await client.remove({
  chatId: "",
  logId: "",
  reactionId: "",
  linkId: "" //오픈채팅
});
```

### 4. 공감 사용자 조회

```javascript
const res = await client.member(
  "chatId",
  "logId",
  "linkId" //오픈채팅
);

// 응답값:
// {
//   success: true,
//   data: [
//     { reactionId: "", userIds: [""] }
//   ]
// }
```

### 5. 공감 검색

```javascript
const res = await client.search("");

// 성공 시
// { success: true, data: [...] }
```

## API

### `new reactService(accessToken, deviceUUID)`

리액션 API 클라이언트를 생성합니다.

- `accessToken`: 카카오 인증 토큰
- `deviceUUID`: 디바이스 식별값

### `add({ chatId, logId, reactionId, linkId })`

메시지에 공감을 추가합니다.

반환:

```javascript
{ success: true, data: { revision: "..." } }
```

### `remove({ chatId, logId, reactionId, linkId })`

메시지의 공감을 제거합니다.

반환:

```javascript
{ success: true, data: { revision: "..." } }
```

### `member(chatId, logId, linkId)`

메시지 공감 상세(공감 ID별 사용자 목록)를 조회합니다.

반환:

```javascript
{
  success: true,
  data: [
    {
      reactionId: "",
      userIds: [""]
    }
  ]
}
```

### `search(q)`

공감 키워드 검색을 수행합니다.

반환:

```javascript
{ success: true, data: [...] }
```

## 라이선스

ISC
