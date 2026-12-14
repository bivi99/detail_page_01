# 해남청년농부 · 군고구마 상세페이지

## 폴더 구성
```
goguma-site/
├─ index.html      페이지 구조
├─ css/style.css   디자인 · 반응형 (PC 860px / 태블릿 / 모바일 600px 이하)
├─ js/main.js      타임세일 카운트다운 · 쿠폰 받기 · 옵션 담기 · FAQ
└─ images/         사진 폴더
```

## 사진 넣기
옵션 박스 사진 3장(option-2kg/5kg/7kg.jpg)은 들어 있어요.
나머지는 Figma에서 아래 레이어를 선택 → 오른쪽 Export → JPG(2x)로 내보낸 뒤
`images/` 폴더에 **아래 파일명 그대로** 넣어 주세요. 사진이 없으면 자리에 이름표가 보여요.

| 파일명 | Figma 레이어 |
|---|---|
| hero.jpg | 사진 · 히어로 (화로 컷) |
| compare-fresh.jpg | 사진 · [사진 3] 손으로 가른 꿀 군고구마 |
| compare-home.jpg | 사진 · 집에서 데운 후 같은 구도 단면 |
| step1-harvest.jpg | 사진 · [사진 2] 수확 컷 |
| step2-roast.jpg | 사진 · [사진 1] 화로 컷 |
| step3-freeze.jpg | 사진 · 급속 냉동 |
| step4-delivery.jpg | 사진 · 우리 집 식탁 |
| point1-farm.jpg | 사진 · [사진 2] 해남 농장 · 수확 고구마 컷 |
| point2-honey.jpg | 사진 · [사진 3] 꿀 흐르는 군고구마 컷 |
| howto-microwave.jpg | 사진 · 전자레인지 조리컷 |
| howto-pan.jpg | 사진 · 후라이팬 조리컷 |

## 동작
- **타임세일**: `index.html`의 `data-deadline="2026-12-21T00:00:00+09:00"` (12/20 일요일 자정) 기준으로 1초마다 갱신. 마감되면 "종료" 상태로 바뀜.
- **쿠폰 받기**: 버튼을 누르면 "받기 완료"로 바뀌고 브라우저에 저장됨(새로고침해도 유지).
- **담기 / 구매하기**: 담기는 장바구니 수량 저장, 구매하기는 안내 메시지. 실제 결제 주소는 `js/main.js`의 주석 부분에 연결.
- **FAQ**: 질문을 누르면 답변이 열리고 닫힘. 답변 문구는 실제 정책에 맞게 확인해 주세요.

## 폰트
Noto Sans KR(Google Fonts) + G마켓 산스(jsDelivr 웹폰트). 실제 서비스 전 G마켓 산스 웹폰트 사용 조건을 확인해 주세요.
