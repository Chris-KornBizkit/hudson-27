# 27 Hudson Row

[게임 열기](https://chris-kornbizkit.github.io/hudson-27/)

휴대폰과 PC에서 즐기는 1인용 저택 꾸미기 머지 게임입니다. 첫 10장에서 다섯 계열의 재료를 합쳐 소품과 가구를 만들고 현관을 꾸밉니다.

## 이어서 플레이

- 자주 쓰는 브라우저에서 위 주소를 즐겨찾기에 추가하세요. 휴대폰에서는 홈 화면에 추가할 수도 있습니다.
- 각 기기에서 같은 Google 계정으로 로그인하세요. 기기를 전환하기 전에 ‘Synced’ 표시를 확인하세요.
- 게스트 기록은 현재 브라우저에만 저장됩니다. 이 브라우저에서 계정을 처음 연결할 때 웹 게스트가 더 앞서 있으면 그 진행을 사용하고 기존 계정 기록을 보관합니다. 이전 파일 실행판의 기록은 자동으로 가져오지 않습니다.
- 두 기기를 동시에 진행하면 먼저 저장된 계정 기록을 불러오고, 충돌한 기록은 계정 메뉴의 ‘Save Archive’에서 확인할 수 있습니다. 복원하면 다른 기기에도 반영됩니다.

## 웹 배포

빌드 과정 없이 GitHub Pages가 `main` 브랜치의 루트에서 자동 배포합니다. 저장 파일이나 서비스 계정 인증 정보는 커밋하지 마세요.

Firebase 웹 앱 이름은 `hudson27`입니다. 현재 진행은 `hudsonPlayers/{uid}/sync/current`, 충돌 및 교체 전 사본은 `hudsonPlayers/{uid}/devices/{slot}`에 저장합니다. 같은 Firebase 프로젝트를 쓰는 달시계 우편국과 인증 세션 및 저장 경로가 분리됩니다. 두 게임이 함께 쓰는 [Firestore 규칙](https://github.com/Chris-KornBizkit/moonclock-manor/blob/main/firestore.rules)은 별도로 관리합니다.

## 현관에서 즐기기

- 첫 대화와 각 장의 대화에서 답을 고르면 상대의 반응이 달라집니다. Skip으로 건너뛰어도 보상은 같습니다. Journal → Conversations에서 다시 읽을 수 있습니다.
- Settings에서 Music과 Sound FX를 따로 조절합니다. 첫 터치나 클릭 후 피아노와 클라리넷이 연주하는 Hudson Morning이 반복됩니다. 게임을 떠나면 자동으로 멈춥니다.
- Vibration은 진동이 지원되는 터치 기기에서만 활성화됩니다. Music과 Vibration 설정은 현재 브라우저에 보관합니다. Animation을 끄면 현관과 머지 효과도 멈춥니다.
- 우편함의 편지, 창가 벤치의 고양이와 꽃밭의 나비는 가구를 놓으며 하나씩 만날 수 있습니다.
