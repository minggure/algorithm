// 개발자 기술면접 CS 하루 한 문제 (운영체제 · 데이터베이스 · 자료구조/알고리즘 · 기타). 새로 작성한 문제예요.
// 답은 정규화(NFKC, 소문자, 공백·일부 기호 제거) 후 정확히 일치하는지로 채점하므로 짧은 용어/숫자로만 답하게 만들었어요.
// 계산형 문제(스케줄링 대기 시간, LRU 페이지 폴트, JOIN 결과 행 수)는 python3/sqlite3로 직접 계산해서 확인했어요.

const TERM = '다음 설명에 해당하는 용어를 쓰시오.';

const os = [
  {
    id: 'os-thread', topic: 'OS · 프로세스와 스레드', prompt: TERM,
    code: '프로세스 안에서 실행되는 흐름의 단위로, 같은 프로세스의 Code·Data·Heap 영역은 공유하고 Stack과 레지스터(PC 포함)는 각자 따로 가진다.',
    answers: ['스레드', '쓰레드', 'Thread'],
    explain: '프로세스는 OS로부터 독립된 메모리 공간을 할당받는 실행 단위이고, 스레드는 그 프로세스 안에서 자원을 공유하며 실행되는 흐름이에요.\n면접 답변: 프로세스는 실행 중인 프로그램으로 독립된 주소 공간을 가지고, 스레드는 프로세스 내부의 실행 흐름으로 Code·Data·Heap을 공유하고 Stack만 따로 가집니다. 그래서 스레드는 생성과 전환 비용이 작지만 공유 자원에 대한 동기화가 필요합니다.\n꼬리 질문: 스레드끼리 Stack을 따로 두는 이유는?',
  },
  {
    id: 'os-thread-stack', topic: 'OS · 스레드 메모리', prompt: '각 스레드가 독립적으로 가지는 메모리 영역을 Code, Data, Heap, Stack 중에서 고르시오.',
    code: '한 프로세스 안에 스레드 A, B가 있다.\n- 전역 변수 count\n- new로 만든 객체 obj\n- 메서드 안의 지역 변수 i\n세 가지 중 지역 변수 i가 저장되는 영역은 스레드마다 따로 존재한다.',
    answers: ['Stack', '스택', '스택 영역'],
    explain: '스레드는 독립적인 실행 흐름이라 함수 호출 정보·지역 변수·복귀 주소를 담는 Stack이 각자 있어야 해요. 전역 변수(Data)와 객체(Heap)는 공유돼요.\n면접 답변: 스레드는 각자 독립적인 함수 호출 흐름을 가져야 하므로 Stack을 따로 가지고, 실행 위치를 기억하기 위해 PC 레지스터도 따로 가집니다. 나머지 Code·Data·Heap은 공유하기 때문에 전역 변수나 힙 객체에 동시 접근할 때 동기화가 필요합니다.',
  },
  {
    id: 'os-context-switch', topic: 'OS · 컨텍스트 스위칭', prompt: TERM,
    code: 'CPU가 실행 중인 프로세스(또는 스레드)를 바꿀 때, 현재 작업의 레지스터·PC 등 상태를 PCB에 저장하고 다음 작업의 상태를 불러오는 과정.',
    answers: ['컨텍스트 스위칭', '문맥 교환', 'Context Switching', 'Context Switch', '컨텍스트 스위치'],
    explain: '인터럽트나 타임 슬라이스 만료 등으로 CPU를 다른 작업에 넘길 때 상태를 저장·복원하는 과정이에요. 이 동안 CPU는 실제 일을 못 하므로 오버헤드예요.\n면접 답변: 컨텍스트 스위칭은 CPU가 다른 프로세스나 스레드를 실행하기 위해 현재 상태를 PCB에 저장하고 다음 작업의 상태를 복원하는 과정입니다. 스레드 간 전환은 주소 공간을 공유해서 캐시·TLB를 비울 필요가 적어 프로세스 간 전환보다 비용이 작습니다.\n꼬리 질문: 프로세스 전환이 스레드 전환보다 비싼 이유는?',
  },
  {
    id: 'os-pcb', topic: 'OS · PCB', prompt: TERM,
    code: '운영체제가 프로세스를 관리하기 위해 프로세스마다 유지하는 자료구조로, PID, 프로세스 상태, 프로그램 카운터, 레지스터 값, 메모리 관리 정보 등을 저장한다.',
    answers: ['PCB', '프로세스 제어 블록', 'Process Control Block'],
    explain: 'PCB는 커널 영역에 저장되고, 컨텍스트 스위칭 때 상태 저장/복원에 쓰여요.\n면접 답변: PCB는 운영체제가 프로세스 정보를 관리하는 자료구조로 PID, 상태, PC, 레지스터, 메모리 정보 등을 담습니다. 컨텍스트 스위칭 시 현재 프로세스의 상태를 PCB에 저장하고 다음 프로세스의 PCB에서 상태를 복원합니다.',
  },
  {
    id: 'os-multi-process', topic: 'OS · 멀티 프로세스 vs 멀티 스레드', prompt: '다음 상황에 더 적합한 방식을 쓰시오. (멀티 프로세스 / 멀티 스레드)',
    code: '크롬 브라우저는 탭 하나가 죽어도 다른 탭은 계속 동작하도록 만들고 싶다.\n메모리를 좀 더 쓰더라도, 한 작업 단위의 오류가 다른 작업에 영향을 주지 않는 안정성이 가장 중요하다.',
    answers: ['멀티 프로세스', '멀티프로세스', 'Multi Process', 'Multiprocess', 'Multi-process', '멀티 프로세싱', '멀티프로세싱'],
    explain: '멀티 스레드는 메모리를 공유해서 한 스레드의 치명적 오류가 프로세스 전체를 죽일 수 있어요. 멀티 프로세스는 주소 공간이 분리돼 있어 격리가 좋아요.\n면접 답변: 멀티 프로세스는 각 프로세스가 독립된 메모리를 가져 하나가 죽어도 다른 프로세스에 영향이 없지만, 메모리 사용과 컨텍스트 스위칭 비용이 크고 통신에 IPC가 필요합니다. 멀티 스레드는 자원을 공유해 가볍고 통신이 쉽지만 동기화 문제와 하나의 오류가 전체로 번지는 위험이 있습니다.',
  },
  {
    id: 'os-deadlock', topic: 'OS · 교착 상태', prompt: TERM,
    code: '스레드 T1은 자원 A를 가진 채 B를 기다리고, 스레드 T2는 자원 B를 가진 채 A를 기다린다.\n두 스레드 모두 영원히 진행하지 못하는 상태.',
    answers: ['교착 상태', '교착상태', '데드락', 'Deadlock', 'Dead Lock'],
    explain: '둘 이상의 작업이 서로가 가진 자원을 기다리며 무한히 대기하는 상태예요.\n면접 답변: 데드락은 두 개 이상의 프로세스나 스레드가 서로 상대가 점유한 자원을 기다리며 무한히 멈춰 있는 상태입니다. 상호 배제, 점유 대기, 비선점, 순환 대기 네 조건이 모두 성립할 때 발생하며, 하나라도 깨면 예방할 수 있습니다.\n꼬리 질문: 실무에서 데드락을 막는 가장 흔한 방법은? (락 획득 순서 통일, 타임아웃)',
  },
  {
    id: 'os-deadlock-circular-wait', topic: 'OS · 교착 상태 조건', prompt: '교착 상태의 4가지 필요 조건 중 빈칸에 들어갈 조건을 쓰시오.',
    code: '1. 상호 배제 (Mutual Exclusion)\n2. 점유 대기 (Hold and Wait)\n3. 비선점 (No Preemption)\n4. (   )  — 프로세스들이 자원을 원형으로 서로 기다리는 구조',
    answers: ['순환 대기', '환형 대기', '순환대기', '환형대기', 'Circular Wait'],
    explain: '네 조건이 모두 만족돼야 데드락이 생겨요. 순환 대기는 자원에 번호를 매겨 항상 오름차순으로만 요청하게 하면 깰 수 있어요.\n면접 답변: 교착 상태의 조건은 상호 배제, 점유 대기, 비선점, 순환 대기입니다. 실무에서는 락 획득 순서를 전역적으로 통일해 순환 대기를 없애는 방식이 가장 많이 쓰입니다.',
  },
  {
    id: 'os-mutex', topic: 'OS · 동기화', prompt: TERM,
    code: '임계 영역에 한 번에 하나의 스레드만 들어가도록 하는 잠금 장치로, 락을 획득한 스레드(소유자)만 그 락을 해제할 수 있다.',
    answers: ['뮤텍스', 'Mutex', '뮤텍스 락', 'Mutex Lock'],
    explain: '뮤텍스는 소유권 개념이 있는 1개짜리 락이에요. 세마포어는 카운트를 가지며 다른 스레드가 signal할 수도 있어요.\n면접 답변: 뮤텍스는 하나의 스레드만 자원에 접근하도록 락을 거는 방식이고 락을 건 스레드만 해제할 수 있습니다. 세마포어는 정수 카운터로 동시에 N개까지 접근을 허용할 수 있고, 소유권이 없어 신호 전달 용도로도 쓰입니다.\n꼬리 질문: 이진 세마포어와 뮤텍스는 같은가?',
  },
  {
    id: 'os-semaphore-count', topic: 'OS · 세마포어', prompt: '대기(block) 상태가 되는 스레드는 몇 개인지 숫자로 쓰시오.',
    code: 'Semaphore s = new Semaphore(3);   // 초기값 3\n\n스레드 5개가 거의 동시에 s.acquire()(P 연산)를 호출했고,\n아직 아무도 release()(V 연산)를 하지 않았다.',
    answers: ['2', '2개'],
    explain: '카운팅 세마포어 초기값 3이므로 3개 스레드는 값을 3→0으로 줄이며 통과하고, 나머지 2개는 대기해요.\n면접 답변: 세마포어는 사용 가능한 자원 개수를 나타내는 정수로, P 연산 시 값을 줄이고 0이면 대기, V 연산 시 값을 늘리고 대기 중인 스레드를 깨웁니다. DB 커넥션처럼 N개로 제한된 자원의 동시 접근 수를 제어할 때 유용합니다.',
  },
  {
    id: 'os-race-condition', topic: 'OS · 동기화', prompt: TERM,
    code: String.raw`static int count = 0;
// 스레드 2개가 동시에 아래를 10000번씩 실행
count++;   // 읽기 → 더하기 → 쓰기

기대값은 20000이지만 실행할 때마다 결과가 달라지고 20000보다 작게 나온다.
이처럼 실행 순서(타이밍)에 따라 결과가 달라지는 상황.`,
    answers: ['경쟁 상태', '경쟁 조건', '레이스 컨디션', 'Race Condition', '경합 조건'],
    explain: 'count++는 원자적이지 않아 두 스레드가 같은 값을 읽고 각자 +1 해서 쓰면 증가분 하나가 사라져요.\n면접 답변: 레이스 컨디션은 여러 스레드가 공유 자원에 동시에 접근할 때 실행 순서에 따라 결과가 달라지는 문제입니다. synchronized나 락으로 임계 영역을 보호하거나, AtomicInteger 같은 원자적 연산을 사용해 해결합니다.',
  },
  {
    id: 'os-critical-section', topic: 'OS · 동기화', prompt: TERM,
    code: '공유 자원에 접근하는 코드 구간으로, 동시에 둘 이상의 스레드가 실행하면 안 되는 영역.\n해결 조건으로 상호 배제, 진행(Progress), 한정 대기(Bounded Waiting)가 있다.',
    answers: ['임계 영역', '임계 구역', '크리티컬 섹션', 'Critical Section', '임계영역', '임계구역'],
    explain: '임계 영역 문제를 해결하려면 상호 배제·진행·한정 대기 세 조건을 만족해야 해요.\n면접 답변: 임계 영역은 공유 자원을 다루어 동시에 하나의 스레드만 실행해야 하는 코드 구간입니다. 뮤텍스, 세마포어, 모니터 같은 동기화 도구로 상호 배제를 보장합니다.',
  },
  {
    id: 'os-starvation', topic: 'OS · 스케줄링', prompt: TERM,
    code: '우선순위 스케줄링에서 높은 우선순위 프로세스가 계속 들어와서, 낮은 우선순위 프로세스가 무한정 CPU를 할당받지 못하는 현상.',
    answers: ['기아 상태', '기아', '기아 현상', 'starvation', '스타베이션'],
    explain: '데드락은 서로 기다려서 아무도 진행 못 하는 것이고, 기아는 시스템은 돌지만 특정 작업만 계속 밀리는 거예요.\n면접 답변: 기아 상태는 우선순위가 낮은 프로세스가 계속 밀려 자원을 할당받지 못하는 현상입니다. 대기 시간이 길어질수록 우선순위를 올려주는 에이징 기법으로 해결합니다.',
  },
  {
    id: 'os-aging', topic: 'OS · 스케줄링', prompt: TERM,
    code: '오래 기다린 프로세스일수록 우선순위를 점진적으로 높여서, 결국에는 CPU를 할당받도록 보장하는 기법.',
    answers: ['에이징', 'Aging', '노화 기법'],
    explain: '기아 상태 해결책이에요.\n면접 답변: 에이징은 대기 시간에 비례해 프로세스의 우선순위를 높여 주는 기법으로, 우선순위 스케줄링에서 발생하는 기아 상태를 방지합니다.',
  },
  {
    id: 'os-round-robin', topic: 'OS · 스케줄링', prompt: '다음 설명에 해당하는 CPU 스케줄링 알고리즘을 쓰시오.',
    code: '각 프로세스에 동일한 크기의 타임 퀀텀(time quantum)을 주고, 시간이 다 되면 강제로 CPU를 빼앗아 준비 큐의 맨 뒤로 보낸다.\n시분할 시스템에 적합한 선점형 방식이다.',
    answers: ['라운드 로빈', 'Round Robin', 'RR', '라운드로빈'],
    explain: '타임 퀀텀이 너무 크면 FCFS와 같아지고, 너무 작으면 컨텍스트 스위칭 오버헤드가 커져요.\n면접 답변: 라운드 로빈은 모든 프로세스에 같은 타임 퀀텀을 주고 순환하며 실행하는 선점형 스케줄링입니다. 응답 시간이 공평하지만 퀀텀 크기 설정이 중요하며, 너무 작으면 컨텍스트 스위칭 비용이 커집니다.',
  },
  {
    id: 'os-sjf-wait', topic: 'OS · 스케줄링', prompt: '비선점 SJF 스케줄링을 적용했을 때 평균 대기 시간을 숫자로 쓰시오.',
    code: '모든 프로세스가 시각 0에 동시에 도착했다.\n\n프로세스 | 실행 시간(Burst)\nP1       | 6\nP2       | 8\nP3       | 7\nP4       | 3',
    answers: ['7', '7.0'],
    explain: '짧은 순서대로 P4(3) → P1(6) → P3(7) → P2(8). 대기 시간은 P4=0, P1=3, P3=9, P2=16이고 합 28 ÷ 4 = 7이에요.\n면접 답변: SJF는 실행 시간이 가장 짧은 작업부터 처리해 평균 대기 시간을 최소화하는 스케줄링입니다. 다만 실행 시간을 미리 알기 어렵고, 긴 작업이 계속 밀리는 기아 상태가 생길 수 있습니다.',
  },
  {
    id: 'os-internal-fragmentation', topic: 'OS · 페이징', prompt: '다음 상황에서 발생하는 단편화의 종류를 쓰시오.',
    code: '페이지 크기가 4KB인 페이징 시스템에서 13KB짜리 프로세스를 적재하면 페이지 4개(16KB)가 할당된다.\n마지막 페이지의 3KB는 아무도 쓰지 못하고 낭비된다.',
    answers: ['내부 단편화', 'Internal Fragmentation', '내부단편화'],
    explain: '할당된 공간 내부에서 남는 낭비는 내부 단편화예요. 세그멘테이션처럼 가변 크기로 할당하면 빈 공간이 흩어지는 외부 단편화가 생겨요.\n면접 답변: 페이징은 메모리를 고정 크기 페이지로 나눠 외부 단편화는 없지만 마지막 페이지에서 내부 단편화가 생길 수 있습니다. 세그멘테이션은 논리적 단위로 가변 크기 할당을 해서 내부 단편화는 없지만 외부 단편화가 발생합니다.',
  },
  {
    id: 'os-virtual-memory', topic: 'OS · 메모리', prompt: TERM,
    code: '프로세스 전체를 물리 메모리에 올리지 않고 필요한 부분만 올려서, 실제 RAM보다 큰 프로그램도 실행할 수 있게 해 주는 메모리 관리 기법.\n각 프로세스는 자신만의 연속된 주소 공간을 가진 것처럼 보인다.',
    answers: ['가상 메모리', 'Virtual Memory', '가상메모리', '가상 기억 장치'],
    explain: '논리 주소를 MMU가 물리 주소로 변환하고, 당장 필요 없는 페이지는 디스크(스왑 영역)에 둬요.\n면접 답변: 가상 메모리는 프로세스에 독립적인 큰 논리 주소 공간을 제공하고 실제로 필요한 페이지만 물리 메모리에 적재하는 기법입니다. 덕분에 메모리보다 큰 프로그램을 실행하고 프로세스 간 메모리를 보호할 수 있습니다.',
  },
  {
    id: 'os-page-fault', topic: 'OS · 메모리', prompt: TERM,
    code: '프로세스가 접근하려는 페이지가 현재 물리 메모리에 없어서 발생하는 인터럽트(트랩).\nOS는 디스크에서 해당 페이지를 읽어 와 프레임에 적재한 뒤 명령을 다시 실행한다.',
    answers: ['페이지 폴트', '페이지 부재', 'Page Fault', '페이지폴트'],
    explain: '페이지 테이블의 valid 비트가 0인 페이지에 접근하면 발생해요. 빈 프레임이 없으면 페이지 교체 알고리즘으로 희생 페이지를 고릅니다.\n면접 답변: 페이지 폴트는 접근하려는 페이지가 메모리에 없을 때 발생하는 예외로, OS가 디스크에서 페이지를 가져와 적재합니다. 디스크 I/O가 필요해 비용이 크기 때문에 LRU 같은 교체 알고리즘으로 폴트 횟수를 줄입니다.',
  },
  {
    id: 'os-lru-count', topic: 'OS · 페이지 교체', prompt: 'LRU 페이지 교체 알고리즘을 적용했을 때 페이지 폴트 횟수를 숫자로 쓰시오.',
    code: '프레임 수: 3 (처음에는 모두 비어 있음)\n페이지 참조 순서:\n7 0 1 2 0 3 0 4 2 3 0 3 2',
    answers: ['9', '9회', '9번'],
    explain: '7,0,1 (폴트 3) → 2: 7 교체 (4) → 0 히트 → 3: 1 교체 (5) → 0 히트 → 4: 2 교체 (6) → 2: 3 교체 (7) → 3: 0 교체 (8) → 0: 4 교체 (9) → 3 히트 → 2 히트. 총 9회예요.\n면접 답변: LRU는 가장 오랫동안 사용되지 않은 페이지를 교체하는 알고리즘으로, 최근에 쓴 데이터는 곧 다시 쓸 확률이 높다는 시간 지역성에 기반합니다. 구현은 해시맵과 이중 연결 리스트를 조합하면 O(1)에 가능합니다.',
  },
  {
    id: 'os-thrashing', topic: 'OS · 메모리', prompt: TERM,
    code: '실행 중인 프로세스 수(멀티프로그래밍 정도)를 계속 늘렸더니, 어느 순간부터 페이지 폴트가 폭증해 CPU가 실제 작업보다 페이지 교체(스왑)에 대부분의 시간을 쓰고 CPU 이용률이 급격히 떨어졌다.',
    answers: ['스래싱', '쓰레싱', 'Thrashing', '스레싱'],
    explain: '각 프로세스가 필요한 최소 프레임(워킹 셋)을 확보하지 못하면 발생해요.\n면접 답변: 스래싱은 메모리가 부족해 페이지 폴트가 과도하게 발생하고 CPU가 페이지 교체에만 시간을 쓰는 현상입니다. 워킹 셋 모델이나 페이지 폴트 빈도(PFF) 기반으로 프레임을 조절하거나 동시 실행 프로세스 수를 줄여 해결합니다.',
  },
  {
    id: 'os-tlb', topic: 'OS · 주소 변환', prompt: TERM,
    code: '페이지 테이블이 메모리에 있으면 주소 변환마다 메모리를 두 번 접근해야 한다.\n이를 줄이기 위해 최근 사용한 "페이지 번호 → 프레임 번호" 매핑을 저장해 두는 MMU 안의 고속 캐시.',
    answers: ['TLB', 'Translation Lookaside Buffer', '변환 색인 버퍼'],
    explain: 'TLB 히트면 페이지 테이블을 보지 않고 바로 물리 주소를 얻어요. 프로세스 전환 시 TLB를 비워야(flush) 할 수 있어 컨텍스트 스위칭 비용에 포함돼요.\n면접 답변: TLB는 페이지 테이블 항목을 캐싱하는 하드웨어 캐시로, 주소 변환 시 메모리 접근 횟수를 줄여 줍니다. 프로세스가 바뀌면 TLB 내용이 무효화되기 때문에 프로세스 간 컨텍스트 스위칭이 스레드 간보다 비쌉니다.',
  },
  {
    id: 'os-system-call', topic: 'OS · 사용자 모드와 커널 모드', prompt: TERM,
    code: '사용자 모드에서 실행 중인 프로그램이 파일 읽기(read), 프로세스 생성(fork) 등 운영체제의 기능을 사용하기 위해 커널에 요청하는 인터페이스.\n호출 시 CPU는 커널 모드로 전환된다.',
    answers: ['시스템 콜', '시스템 호출', 'System Call', '시스템콜', 'syscall'],
    explain: '하드웨어·중요 자원은 커널 모드에서만 접근할 수 있어서, 사용자 프로그램은 시스템 콜로 커널에 부탁해야 해요.\n면접 답변: 시스템 콜은 사용자 프로그램이 커널의 기능을 사용하기 위한 인터페이스로, 호출 시 사용자 모드에서 커널 모드로 전환됩니다. 이렇게 모드를 나누는 이유는 사용자 프로그램이 하드웨어나 다른 프로세스 메모리에 직접 접근하지 못하도록 보호하기 위해서입니다.',
  },
  {
    id: 'os-ipc', topic: 'OS · IPC', prompt: TERM,
    code: '서로 독립된 주소 공간을 가진 프로세스들이 데이터를 주고받기 위한 방법의 총칭.\n예: 파이프, 메시지 큐, 공유 메모리, 소켓, 시그널',
    answers: ['IPC', '프로세스 간 통신', 'Inter Process Communication', 'Inter-Process Communication', '프로세스간 통신'],
    explain: '공유 메모리는 커널을 거치지 않아 빠르지만 동기화가 필요하고, 메시지 전달 방식은 커널이 중개해 안전하지만 느려요.\n면접 답변: IPC는 프로세스 간 통신 방법으로 파이프, 메시지 큐, 공유 메모리, 소켓 등이 있습니다. 공유 메모리는 가장 빠르지만 동기화를 직접 해야 하고, 메시지 패싱 방식은 커널이 관리해 구현이 쉽지만 오버헤드가 있습니다.',
  },
  {
    id: 'os-non-blocking', topic: 'OS · 블로킹/논블로킹', prompt: '다음 설명에 해당하는 방식을 쓰시오. (블로킹 / 논블로킹)',
    code: '호출된 함수가 작업이 끝날 때까지 기다리지 않고 즉시 제어권을 호출한 쪽에 돌려준다.\n호출한 쪽은 그 사이 다른 일을 할 수 있다.',
    answers: ['논블로킹', 'Non-Blocking', 'Nonblocking', '넌블로킹', 'Non Blocking'],
    explain: '블로킹/논블로킹은 "제어권을 바로 돌려주는가", 동기/비동기는 "작업 완료를 누가 신경 쓰는가(결과를 기다려 순서를 맞추는가)"의 관점이에요.\n면접 답변: 블로킹과 논블로킹은 호출된 함수가 제어권을 바로 반환하는지의 차이이고, 동기와 비동기는 호출한 쪽이 작업 완료를 직접 확인하는지, 콜백 등으로 통보받는지의 차이입니다. 그래서 두 개념은 독립적이고 동기-논블로킹, 비동기-블로킹 같은 조합도 가능합니다.',
  },
  {
    id: 'os-spatial-locality', topic: 'OS · 캐시 지역성', prompt: '두 번째 코드가 더 빠른 이유가 되는 지역성의 종류를 쓰시오. (시간 지역성 / 공간 지역성)',
    code: String.raw`int[][] a = new int[4096][4096];

// (1) 열 우선 순회 - 느림
for (int j = 0; j < 4096; j++)
    for (int i = 0; i < 4096; i++) sum += a[i][j];

// (2) 행 우선 순회 - 빠름
for (int i = 0; i < 4096; i++)
    for (int j = 0; j < 4096; j++) sum += a[i][j];`,
    answers: ['공간 지역성', 'Spatial Locality', '공간지역성'],
    explain: '행 우선 순회는 메모리에 연속으로 놓인 원소를 차례로 접근해서, 캐시 라인 단위로 가져온 인접 데이터를 그대로 활용해요.\n면접 답변: 공간 지역성은 최근 접근한 주소 근처의 데이터가 곧 접근될 가능성이 높다는 성질이고, 시간 지역성은 최근 접근한 데이터가 다시 접근될 가능성이 높다는 성질입니다. 캐시는 이 지역성을 이용해 캐시 라인 단위로 데이터를 가져오므로, 배열을 연속된 순서로 순회하면 캐시 히트율이 높아집니다.',
  },
];

const db = [
  {
    id: 'db-index', topic: 'DB · 인덱스', prompt: TERM,
    code: '테이블의 특정 컬럼 값을 정렬된 별도 자료구조로 관리해서 조회(SELECT) 속도를 높이는 객체.\n대신 INSERT/UPDATE/DELETE 시 이 구조도 갱신해야 해서 쓰기 성능이 떨어지고 추가 저장 공간이 필요하다.',
    answers: ['인덱스', 'Index', '색인'],
    explain: '책의 찾아보기처럼 원하는 행의 위치를 빠르게 찾게 해 줘요.\n면접 답변: 인덱스는 검색 속도를 높이기 위해 컬럼 값을 정렬된 구조로 저장한 자료구조로, 주로 B+Tree로 구현됩니다. 조회는 빨라지지만 쓰기 작업 시 인덱스도 갱신해야 해서 쓰기 성능이 떨어지므로 조회가 잦고 카디널리티가 높은 컬럼에 거는 것이 좋습니다.',
  },
  {
    id: 'db-bplus-tree', topic: 'DB · 인덱스 자료구조', prompt: '다음 설명에 해당하는 자료구조를 쓰시오.',
    code: 'MySQL InnoDB 인덱스의 기본 자료구조.\n- 실제 데이터(또는 레코드 포인터)는 리프 노드에만 저장된다.\n- 리프 노드끼리 연결 리스트로 이어져 있어 범위 검색(BETWEEN, >, <)에 유리하다.\n- 항상 균형을 유지해 탐색이 O(log n)이다.',
    answers: ['B+Tree', 'B+트리', 'B+ Tree', 'B플러스트리', 'B Plus Tree', 'B+ 트리'],
    explain: 'B-Tree는 모든 노드에 데이터가 있지만, B+Tree는 리프에만 데이터가 있고 리프가 연결돼 있어 순차·범위 탐색이 빨라요.\n면접 답변: 인덱스는 주로 B+Tree로 구현되는데, 균형 트리라 탐색이 O(log n)이고 리프 노드가 연결 리스트로 이어져 범위 검색에 효율적입니다. 해시 인덱스는 동등 비교는 O(1)이지만 범위 검색이나 정렬에 쓸 수 없어 일반적인 인덱스로는 B+Tree가 쓰입니다.\n꼬리 질문: 해시 테이블이 더 빠른데 왜 인덱스에 B+Tree를 쓰나요?',
  },
  {
    id: 'db-index-like', topic: 'DB · 인덱스 미사용', prompt: 'name 컬럼에 B+Tree 인덱스가 있을 때, 인덱스를 효율적으로 활용할 수 없는 쿼리의 번호를 쓰시오.',
    code: String.raw`(1) SELECT * FROM member WHERE name = 'kim';
(2) SELECT * FROM member WHERE name LIKE 'kim%';
(3) SELECT * FROM member WHERE name LIKE '%kim';`,
    answers: ['3', '(3)', '③'],
    explain: "인덱스는 값의 앞부분부터 정렬돼 있어서 'kim%'처럼 접두어가 정해지면 범위를 좁힐 수 있지만, '%kim'은 시작 값을 알 수 없어 풀 스캔이 돼요. 컬럼에 함수를 씌우거나(WHERE UPPER(name)=...) 암묵적 형변환이 일어날 때도 인덱스를 못 타요.\n면접 답변: 인덱스는 정렬된 구조이기 때문에 LIKE '%값'처럼 앞부분이 와일드카드이거나, 인덱스 컬럼을 함수로 가공하거나, 복합 인덱스의 선두 컬럼 없이 조회하면 인덱스를 제대로 사용할 수 없습니다. 실행 계획(EXPLAIN)으로 실제 인덱스 사용 여부를 확인하는 것이 중요합니다.",
  },
  {
    id: 'db-cardinality', topic: 'DB · 인덱스 설계', prompt: TERM,
    code: '컬럼에 들어 있는 값의 중복 정도를 나타내는 지표로, 서로 다른 값의 개수를 의미한다.\n예: 성별 컬럼은 이 값이 낮고, 주민등록번호 컬럼은 이 값이 높다.\n이 값이 낮은 컬럼에는 인덱스를 걸어도 효과가 적다.',
    answers: ['카디널리티', 'Cardinality'],
    explain: '값 종류가 적으면(성별 M/F) 인덱스로 걸러도 절반이 남아 풀 스캔과 별 차이가 없어요.\n면접 답변: 카디널리티는 컬럼 값의 고유한 정도로, 카디널리티가 높을수록 인덱스로 검색 범위를 크게 줄일 수 있습니다. 그래서 인덱스는 중복이 적은 컬럼에 거는 것이 효과적이고, 복합 인덱스에서는 보통 카디널리티가 높은 컬럼을 앞에 둡니다.',
  },
  {
    id: 'db-clustered-index', topic: 'DB · 인덱스 종류', prompt: TERM,
    code: '인덱스 키 순서대로 테이블의 실제 데이터 행이 물리적으로 정렬되어 저장되는 인덱스.\n테이블당 하나만 만들 수 있으며, InnoDB에서는 기본 키(PK)가 이 인덱스가 된다.',
    answers: ['클러스터드 인덱스', '클러스터형 인덱스', 'Clustered Index', '클러스터 인덱스', '클러스터링 인덱스'],
    explain: '논클러스터드(세컨더리) 인덱스는 데이터와 별도로 저장되고, InnoDB에서는 리프에 PK 값을 들고 있어 다시 클러스터드 인덱스를 탐색해요.\n면접 답변: 클러스터드 인덱스는 데이터 자체가 인덱스 순서대로 정렬되어 저장되므로 테이블당 하나만 존재하고 범위 검색에 유리합니다. 논클러스터드 인덱스는 별도의 인덱스 구조에 데이터 위치(InnoDB는 PK)를 저장해 여러 개 만들 수 있지만 한 번 더 찾아가는 비용이 있습니다.',
  },
  {
    id: 'db-transaction', topic: 'DB · 트랜잭션', prompt: TERM,
    code: '계좌 이체에서 "A 계좌 출금"과 "B 계좌 입금"은 둘 다 성공하거나 둘 다 취소되어야 한다.\n이처럼 데이터베이스의 상태를 변화시키기 위해 한꺼번에 수행되어야 하는 논리적인 작업 단위.',
    answers: ['트랜잭션', 'Transaction'],
    explain: 'COMMIT으로 확정하고 ROLLBACK으로 되돌려요. Spring에서는 @Transactional로 선언적으로 관리해요.\n면접 답변: 트랜잭션은 DB 상태를 변경하는 하나의 논리적 작업 단위로, 전부 성공하면 커밋하고 하나라도 실패하면 롤백합니다. 원자성, 일관성, 격리성, 지속성의 ACID 특성을 보장해야 합니다.',
  },
  {
    id: 'db-atomicity', topic: 'DB · ACID', prompt: 'ACID 중 다음 설명에 해당하는 특성을 쓰시오.',
    code: '트랜잭션의 연산은 모두 반영되거나, 하나도 반영되지 않아야 한다. (All or Nothing)\n이체 도중 서버가 죽으면 출금만 되고 입금이 안 된 상태로 남으면 안 된다.',
    answers: ['원자성', 'Atomicity'],
    explain: 'A 원자성, C 일관성(Consistency), I 격리성(Isolation), D 지속성(Durability). 원자성은 Undo 로그로 롤백해서 보장해요.\n면접 답변: ACID는 원자성, 일관성, 격리성, 지속성입니다. 원자성은 트랜잭션이 전부 반영되거나 전혀 반영되지 않아야 한다는 것이고, 지속성은 커밋된 결과가 장애가 나도 유지되어야 한다는 것입니다.',
  },
  {
    id: 'db-dirty-read', topic: 'DB · 격리 수준 이상 현상', prompt: '다음 상황에서 발생한 이상 현상을 쓰시오.',
    code: 'T1: UPDATE account SET balance = 0 WHERE id = 1;   -- 아직 커밋 안 함\nT2: SELECT balance FROM account WHERE id = 1;     -- 0을 읽음\nT1: ROLLBACK;\n\nT2는 존재한 적 없는(커밋되지 않은) 데이터를 읽었다.',
    answers: ['Dirty Read', '더티 리드', '더티리드', '오손 읽기'],
    explain: 'READ UNCOMMITTED에서만 발생해요. READ COMMITTED 이상이면 커밋된 데이터만 읽어요.\n면접 답변: Dirty Read는 다른 트랜잭션이 아직 커밋하지 않은 데이터를 읽는 현상으로, 그 트랜잭션이 롤백되면 잘못된 데이터를 사용하게 됩니다. READ COMMITTED 이상의 격리 수준에서 방지됩니다.',
  },
  {
    id: 'db-non-repeatable-read', topic: 'DB · 격리 수준 이상 현상', prompt: '다음 상황에서 발생한 이상 현상을 쓰시오.',
    code: "T1: SELECT name FROM member WHERE id = 1;   -- 'kim'\nT2: UPDATE member SET name = 'lee' WHERE id = 1; COMMIT;\nT1: SELECT name FROM member WHERE id = 1;   -- 'lee'\n\n하나의 트랜잭션 안에서 같은 행을 두 번 읽었는데 값이 달라졌다.",
    answers: ['Non-Repeatable Read', '반복 불가능한 읽기', 'Non Repeatable Read', '논리피터블 리드', '반복불가능한읽기', 'Nonrepeatable Read'],
    explain: 'READ COMMITTED에서 발생할 수 있고, REPEATABLE READ부터 방지돼요.\n면접 답변: Non-Repeatable Read는 한 트랜잭션에서 같은 행을 두 번 조회했을 때 다른 트랜잭션의 수정·커밋 때문에 값이 달라지는 현상입니다. REPEATABLE READ 이상의 격리 수준에서는 MVCC 스냅샷을 사용해 같은 값을 읽도록 보장합니다.',
  },
  {
    id: 'db-phantom-read', topic: 'DB · 격리 수준 이상 현상', prompt: '다음 상황에서 발생한 이상 현상을 쓰시오.',
    code: 'T1: SELECT COUNT(*) FROM orders WHERE price > 1000;   -- 3건\nT2: INSERT INTO orders(price) VALUES (5000); COMMIT;\nT1: SELECT COUNT(*) FROM orders WHERE price > 1000;   -- 4건\n\n기존 행의 값은 그대로인데, 같은 조건으로 조회했을 때 없던 행이 새로 나타났다.',
    answers: ['Phantom Read', '팬텀 리드', '유령 읽기', '팬텀리드', '팬텀'],
    explain: '값 변경이 아니라 행의 추가/삭제로 결과 집합이 달라지는 게 Non-Repeatable Read와의 차이예요. 표준상 SERIALIZABLE에서 완전히 막혀요(InnoDB는 갭 락/MVCC로 REPEATABLE READ에서도 대부분 방지).\n면접 답변: Phantom Read는 같은 조건으로 여러 번 조회할 때 다른 트랜잭션의 INSERT나 DELETE로 결과 행 집합이 달라지는 현상입니다. 표준 격리 수준에서는 SERIALIZABLE에서 방지되며, MySQL InnoDB는 넥스트 키 락으로 REPEATABLE READ에서도 대부분 막아 줍니다.',
  },
  {
    id: 'db-mysql-default-isolation', topic: 'DB · 격리 수준', prompt: 'MySQL(InnoDB)의 기본 트랜잭션 격리 수준을 쓰시오.',
    code: '격리 수준(낮음 → 높음)\nREAD UNCOMMITTED → READ COMMITTED → REPEATABLE READ → SERIALIZABLE\n\n참고: Oracle, PostgreSQL의 기본값은 READ COMMITTED이다.',
    answers: ['REPEATABLE READ', 'Repeatable Read', 'REPEATABLE_READ', '반복 가능한 읽기'],
    explain: 'InnoDB는 MVCC로 트랜잭션 시작 시점의 스냅샷을 읽어 REPEATABLE READ를 기본으로 제공해요.\n면접 답변: MySQL InnoDB의 기본 격리 수준은 REPEATABLE READ이고, MVCC를 이용해 트랜잭션 내에서 같은 데이터를 반복 조회해도 동일한 결과를 보장합니다. 격리 수준이 높을수록 일관성은 좋아지지만 동시성이 떨어지므로 서비스 특성에 맞게 선택해야 합니다.',
  },
  {
    id: 'db-optimistic-lock', topic: 'DB · 락', prompt: '다음 방식의 락 전략 이름을 쓰시오. (낙관적 락 / 비관적 락)',
    code: String.raw`-- 조회할 때 락을 걸지 않고 version 컬럼을 함께 읽는다.
SELECT id, stock, version FROM item WHERE id = 1;   -- version = 7

-- 수정할 때 version이 그대로인지 확인
UPDATE item SET stock = stock - 1, version = version + 1
 WHERE id = 1 AND version = 7;
-- 영향받은 행이 0개면 누군가 먼저 수정한 것 → 재시도/예외`,
    answers: ['낙관적 락', 'Optimistic Lock', '낙관적 잠금', 'Optimistic Locking', '낙관락'],
    explain: '충돌이 드물다고 가정하고 커밋 시점에 버전으로 충돌을 감지해요. JPA의 @Version이 이 방식이에요.\n면접 답변: 낙관적 락은 충돌이 거의 없다고 가정하고 버전 컬럼으로 수정 시점에 충돌을 감지하는 방식이며, DB 락을 잡지 않아 성능이 좋지만 충돌 시 재시도 로직이 필요합니다. 비관적 락은 SELECT ... FOR UPDATE처럼 조회 시점에 락을 걸어 충돌을 원천 차단하지만 대기와 데드락 위험이 있습니다.',
  },
  {
    id: 'db-pessimistic-lock', topic: 'DB · 락', prompt: '다음 쿼리가 사용하는 락 전략 이름을 쓰시오. (낙관적 락 / 비관적 락)',
    code: String.raw`START TRANSACTION;
SELECT stock FROM item WHERE id = 1 FOR UPDATE;   -- 다른 트랜잭션은 이 행 수정 시 대기
UPDATE item SET stock = stock - 1 WHERE id = 1;
COMMIT;`,
    answers: ['비관적 락', 'Pessimistic Lock', '비관적 잠금', 'Pessimistic Locking', '비관락'],
    explain: 'FOR UPDATE는 배타 락(X Lock)을 걸어 트랜잭션이 끝날 때까지 다른 트랜잭션의 수정을 막아요.\n면접 답변: 비관적 락은 충돌이 자주 일어난다고 가정하고 데이터를 읽을 때부터 락을 거는 방식으로, 재고 차감처럼 충돌이 잦은 곳에 적합합니다. 다만 락 대기로 처리량이 줄고 데드락 가능성이 있어 락 범위를 짧게 유지해야 합니다.',
  },
  {
    id: 'db-1nf', topic: 'DB · 정규화', prompt: '다음 테이블을 고쳐서 만족시키려는 정규형을 쓰시오.',
    code: '학생(학번, 이름, 수강과목)\n\n학번 | 이름 | 수강과목\n1001 | 홍길동 | 자료구조, 운영체제, DB\n\n하나의 칸에 여러 값이 들어 있어, 각 칸이 원자값만 갖도록 행을 나눈다.',
    answers: ['제1정규형', '1NF', '1정규형', '제 1 정규형', '제1 정규형'],
    explain: '1NF: 모든 속성 값이 원자값. 2NF: 부분 함수 종속 제거. 3NF: 이행 함수 종속 제거. BCNF: 모든 결정자가 후보 키.\n면접 답변: 제1정규형은 모든 컬럼이 더 이상 나눌 수 없는 원자값을 갖도록 하는 것입니다. 정규화는 중복을 줄이고 삽입·수정·삭제 이상을 방지하기 위해 테이블을 분해하는 과정입니다.',
  },
  {
    id: 'db-2nf', topic: 'DB · 정규화', prompt: '다음 분해로 만족시키려는 정규형을 쓰시오.',
    code: '수강(학번, 과목코드, 성적, 과목명)   기본키: (학번, 과목코드)\n\n과목명은 기본키 전체가 아니라 과목코드에만 종속된다(부분 함수 종속).\n→ 수강(학번, 과목코드, 성적) + 과목(과목코드, 과목명)으로 분리',
    answers: ['제2정규형', '2NF', '2정규형', '제 2 정규형', '제2 정규형'],
    explain: '복합 키의 일부에만 종속되는 속성을 분리하는 게 2NF예요. 기본키가 단일 컬럼이면 1NF만 만족해도 자동으로 2NF예요.\n면접 답변: 제2정규형은 제1정규형을 만족하면서 기본키의 일부에만 종속되는 부분 함수 종속을 제거한 상태입니다. 복합 기본키를 가진 테이블에서 일부 키에만 종속된 컬럼을 별도 테이블로 분리합니다.',
  },
  {
    id: 'db-3nf', topic: 'DB · 정규화', prompt: '다음 분해로 만족시키려는 정규형을 쓰시오.',
    code: '사원(사번, 이름, 부서코드, 부서명)   기본키: 사번\n\n사번 → 부서코드, 부서코드 → 부서명 이므로 사번 → 부서명은 이행적 종속이다.\n→ 사원(사번, 이름, 부서코드) + 부서(부서코드, 부서명)으로 분리',
    answers: ['제3정규형', '3NF', '3정규형', '제 3 정규형', '제3 정규형'],
    explain: 'A → B, B → C 일 때 A → C 가 성립하는 이행적 함수 종속을 제거하는 게 3NF예요.\n면접 답변: 제3정규형은 제2정규형을 만족하면서 기본키가 아닌 컬럼이 다른 일반 컬럼에 종속되는 이행적 함수 종속을 제거한 상태입니다. 이를 통해 부서명 변경 시 여러 행을 수정해야 하는 갱신 이상을 막을 수 있습니다.',
  },
  {
    id: 'db-bcnf', topic: 'DB · 정규화', prompt: '다음 조건을 만족하는 정규형을 쓰시오.',
    code: '제3정규형을 만족하면서, 테이블의 모든 결정자(함수 종속의 왼쪽)가 후보 키인 정규형.\n\n예: 수강(학생, 과목, 교수)에서 "교수 → 과목"이 성립하지만 교수는 후보 키가 아니라면 이 정규형을 위반한다.',
    answers: ['BCNF', '보이스코드 정규형', 'Boyce-Codd Normal Form', '보이스-코드 정규형', '보이스 코드 정규형', 'Boyce Codd Normal Form'],
    explain: 'BCNF는 3NF보다 강한 조건으로, 후보 키가 아닌 결정자를 분리해요.\n면접 답변: BCNF는 모든 결정자가 후보 키여야 한다는 조건을 만족하는 정규형으로, 제3정규형에서도 남을 수 있는 이상 현상을 제거합니다. 다만 과도한 분해는 조인 비용을 늘리므로 실무에서는 보통 3NF나 BCNF 수준에서 멈춥니다.',
  },
  {
    id: 'db-denormalization', topic: 'DB · 반정규화', prompt: TERM,
    code: '게시글 목록을 조회할 때마다 댓글 테이블과 JOIN + COUNT를 하느라 느려서, 게시글 테이블에 comment_count 컬럼을 추가해 중복 저장하기로 했다.\n이처럼 조회 성능을 위해 의도적으로 중복을 허용하거나 테이블을 합치는 작업.',
    answers: ['반정규화', '역정규화', 'Denormalization', '비정규화'],
    explain: '읽기 성능은 좋아지지만 데이터 정합성(댓글 수 동기화)을 애플리케이션이 책임져야 해요.\n면접 답변: 반정규화는 정규화된 테이블에서 조인 비용이 클 때 조회 성능을 위해 중복을 허용하거나 테이블을 합치는 기법입니다. 읽기 성능은 좋아지지만 쓰기 시 중복 데이터를 함께 갱신해야 해서 정합성 관리 비용이 생깁니다.',
  },
  {
    id: 'db-inner-join-count', topic: 'DB · JOIN', prompt: '다음 SQL을 실행했을 때 결과 행의 개수를 숫자로 쓰시오.',
    code: String.raw`-- 테이블 A          -- 테이블 B
-- id | name         -- id | v
--  1 | a            --  2 | x
--  2 | b            --  3 | y
--  3 | c            --  3 | z
--  3 | d            --  4 | w

SELECT * FROM A INNER JOIN B ON A.id = B.id;`,
    answers: ['5', '5개', '5행'],
    explain: 'id=2: A 1행 × B 1행 = 1, id=3: A 2행 × B 2행 = 4, id=1·4는 짝이 없어 제외. 합계 5행이에요.\n면접 답변: INNER JOIN은 조인 조건을 만족하는 행만 반환하며, 조인 키에 중복이 있으면 일치하는 행끼리 모든 조합이 만들어집니다. 그래서 1:N이나 N:M 조인에서는 결과 행 수가 늘어날 수 있다는 점을 주의해야 합니다.',
  },
  {
    id: 'db-left-join-count', topic: 'DB · JOIN', prompt: '다음 SQL을 실행했을 때 결과 행의 개수를 숫자로 쓰시오.',
    code: String.raw`-- 테이블 A          -- 테이블 B
-- id | name         -- id | v
--  1 | a            --  2 | x
--  2 | b            --  3 | y
--  3 | c            --  3 | z
--  3 | d            --  4 | w

SELECT * FROM A LEFT OUTER JOIN B ON A.id = B.id;`,
    answers: ['6', '6개', '6행'],
    explain: 'INNER JOIN 결과 5행에, 짝이 없는 A의 id=1 행이 B 컬럼을 NULL로 채워 1행 추가돼 6행이에요. B의 id=4는 왼쪽 기준이라 나오지 않아요.\n면접 답변: LEFT OUTER JOIN은 왼쪽 테이블의 모든 행을 유지하고, 오른쪽에 일치하는 행이 없으면 NULL로 채워 반환합니다. 일치하는 행이 여러 개면 그만큼 행이 복제되므로 결과 행 수는 왼쪽 테이블 행 수 이상이 됩니다.',
  },
  {
    id: 'db-foreign-key', topic: 'DB · 키', prompt: TERM,
    code: '주문(order) 테이블의 member_id 컬럼은 회원(member) 테이블의 기본 키를 참조한다.\n존재하지 않는 회원 번호로는 주문을 넣을 수 없도록 참조 무결성을 보장하는 키.',
    answers: ['외래 키', '외래키', 'Foreign Key', 'FK', '참조 키'],
    explain: '기본 키(PK)는 행을 유일하게 식별(NOT NULL + UNIQUE)하고, 외래 키는 다른 테이블의 키를 참조해 관계를 맺어요.\n면접 답변: 외래 키는 다른 테이블의 기본 키를 참조하는 컬럼으로, 참조 무결성을 보장해 존재하지 않는 데이터를 참조하지 못하게 합니다. ON DELETE CASCADE 같은 옵션으로 부모 행 삭제 시 동작을 정할 수 있습니다.',
  },
  {
    id: 'db-cap', topic: 'DB · 분산 시스템', prompt: TERM,
    code: '분산 데이터베이스 시스템은 일관성(Consistency), 가용성(Availability), 분할 내성(Partition Tolerance) 세 가지를 동시에 모두 만족할 수 없고, 최대 두 가지만 보장할 수 있다는 이론.',
    answers: ['CAP 정리', 'CAP', 'CAP 이론', 'CAP Theorem', '브루어의 정리'],
    explain: '네트워크 분할은 현실에서 피할 수 없으므로 실제로는 장애 시 C와 A 중 무엇을 택할지(CP vs AP)의 문제예요.\n면접 답변: CAP 정리는 분산 시스템이 일관성, 가용성, 분할 내성을 동시에 모두 보장할 수 없다는 이론입니다. 네트워크 분할은 피할 수 없기 때문에 실제로는 분할 상황에서 일관성을 택할지(CP, 예: HBase) 가용성을 택할지(AP, 예: Cassandra)를 결정하게 됩니다.',
  },
  {
    id: 'db-sharding', topic: 'DB · 확장', prompt: TERM,
    code: '회원 테이블이 너무 커져서 user_id % 4 값에 따라 4대의 DB 서버에 행을 나눠 저장하기로 했다.\n같은 스키마의 데이터를 특정 키 기준으로 여러 DB에 수평 분할하는 기법.',
    answers: ['샤딩', 'Sharding', '수평 분할', '수평 파티셔닝'],
    explain: '레플리케이션은 같은 데이터를 복제해 읽기 부하 분산·고가용성을 얻는 것이고, 샤딩은 데이터를 나눠 쓰기·저장 용량까지 분산하는 거예요.\n면접 답변: 샤딩은 데이터를 샤드 키 기준으로 여러 DB 서버에 수평 분할해 저장하는 방식으로 쓰기와 저장 용량을 분산할 수 있습니다. 레플리케이션은 마스터 데이터를 슬레이브에 복제해 읽기 부하를 분산하고 장애에 대비하는 방식이며, 둘은 함께 사용되기도 합니다.\n꼬리 질문: 샤딩의 단점은? (샤드 간 JOIN/트랜잭션 어려움, 재분배 비용)',
  },
  {
    id: 'db-connection-pool', topic: 'DB · 커넥션', prompt: TERM,
    code: '요청마다 DB 연결을 새로 맺고 끊으면 TCP 연결·인증 비용이 크다.\n그래서 미리 일정 개수의 DB 연결을 만들어 두고, 요청이 오면 빌려 주고 다 쓰면 반납받아 재사용하는 기법.\n(Spring Boot 기본 구현체: HikariCP)',
    answers: ['커넥션 풀', 'Connection Pool', 'DBCP', '커넥션풀', '커넥션 풀링', 'Connection Pooling'],
    explain: '풀 크기가 너무 작으면 대기가 생기고, 너무 크면 DB 서버 자원(메모리, 컨텍스트 스위칭)을 낭비해요.\n면접 답변: 커넥션 풀은 DB 커넥션을 미리 생성해 두고 재사용하여 연결 생성 비용을 줄이는 기법입니다. Spring Boot는 기본으로 HikariCP를 사용하며, 풀 크기는 DB와 애플리케이션 스레드 수를 고려해 적절히 설정해야 합니다.',
  },
  {
    id: 'db-explain', topic: 'DB · 실행 계획', prompt: '빈칸에 들어갈 MySQL 키워드를 쓰시오.',
    code: String.raw`(  ?  ) SELECT * FROM orders WHERE member_id = 10;

+----+-------------+--------+------+---------------+-------------+------+
| id | select_type | table  | type | possible_keys | key         | rows |
+----+-------------+--------+------+---------------+-------------+------+
|  1 | SIMPLE      | orders | ref  | idx_member    | idx_member  |   12 |
+----+-------------+--------+------+---------------+-------------+------+`,
    answers: ['EXPLAIN', 'DESC', 'DESCRIBE', 'EXPLAIN ANALYZE'],
    explain: 'EXPLAIN은 옵티마이저가 세운 실행 계획을 보여 줘요. type이 ALL이면 풀 테이블 스캔, key가 NULL이면 인덱스를 안 쓴 거예요.\n면접 답변: 쿼리가 느릴 때는 EXPLAIN으로 실행 계획을 확인해 인덱스 사용 여부(key), 접근 방식(type), 예상 스캔 행 수(rows)를 봅니다. type이 ALL이면 풀 스캔이므로 인덱스 추가나 쿼리 수정을 검토합니다.',
  },
  {
    id: 'db-redis', topic: 'DB · NoSQL/캐시', prompt: '다음 설명에 해당하는 저장소 이름을 쓰시오.',
    code: '- 데이터를 메모리에 저장하는 Key-Value 기반 NoSQL\n- String, List, Set, Sorted Set, Hash 등 다양한 자료구조 지원\n- 싱글 스레드로 명령을 처리해 원자성이 보장됨\n- 캐시, 세션 저장소, 랭킹(Sorted Set), 분산 락 등에 사용',
    answers: ['Redis', '레디스'],
    explain: 'Memcached도 인메모리 캐시지만 다양한 자료구조와 영속성(RDB/AOF) 지원은 Redis의 특징이에요.\n면접 답변: Redis는 인메모리 Key-Value 저장소로 매우 빠르고 다양한 자료구조를 지원해 캐시, 세션 저장, 랭킹, 분산 락 등에 사용합니다. 메모리 기반이라 데이터 유실 가능성이 있어 RDB 스냅샷이나 AOF로 영속성을 보완합니다.\n꼬리 질문: 캐시와 DB 데이터 정합성은 어떻게 맞추나요? (Cache-Aside, TTL, 쓰기 시 무효화)',
  },
];

const ds = [
  {
    id: 'ds-hash-avg', topic: '자료구조 · 시간 복잡도', prompt: '해시 테이블의 평균 탐색 시간 복잡도를 빅오 표기법으로 쓰시오.',
    code: 'HashMap<String, Integer> map = new HashMap<>();\nmap.get("apple");   // 평균적으로 몇 번 만에 찾을까?',
    answers: ['O(1)', '1', 'O1'],
    explain: '해시 함수로 버킷 위치를 바로 계산하므로 평균 O(1)이에요. 충돌이 심하면 최악 O(n)이고, Java 8 HashMap은 한 버킷이 8개를 넘으면 트리로 바꿔 최악 O(log n)으로 줄여요.\n면접 답변: 해시 테이블은 키를 해시 함수로 인덱스로 변환해 평균 O(1)에 탐색합니다. 충돌이 많으면 성능이 O(n)까지 떨어질 수 있어 좋은 해시 함수와 적절한 리사이징이 중요합니다.',
  },
  {
    id: 'ds-stack', topic: '자료구조 · 스택', prompt: '다음 설명에 해당하는 자료구조를 쓰시오.',
    code: '- 마지막에 넣은 데이터가 가장 먼저 나오는 LIFO 구조\n- 활용: 함수 호출 기록, 괄호 검사, 브라우저 뒤로 가기, DFS, Undo',
    answers: ['스택', 'Stack'],
    explain: '큐는 FIFO, 스택은 LIFO예요.\n면접 답변: 스택은 후입선출(LIFO) 구조로 push와 pop이 O(1)이며 함수 호출 스택, 괄호 검사, DFS 등에 쓰입니다. 큐는 선입선출(FIFO) 구조로 BFS, 작업 대기열 등에 쓰입니다.\n꼬리 질문: 스택 2개로 큐를 구현하려면?',
  },
  {
    id: 'ds-stack-sim', topic: '자료구조 · 스택', prompt: 'pop()으로 꺼낸 값을 순서대로 공백으로 구분해 쓰시오.',
    code: String.raw`Deque<Integer> st = new ArrayDeque<>();
st.push(1); st.push(2); st.push(3);
System.out.print(st.pop() + " ");
st.push(4);
System.out.print(st.pop() + " ");
System.out.print(st.pop());`,
    answers: ['3 4 2', '342', '3,4,2'],
    explain: '[1,2,3] → pop 3 → [1,2] → push 4 → [1,2,4] → pop 4 → pop 2. 결과 3 4 2예요.\n면접 답변: Java에서 스택은 동기화 오버헤드가 있는 Stack 클래스보다 ArrayDeque를 쓰는 것이 권장됩니다. push/pop 모두 맨 앞(top)에서 일어나 O(1)입니다.',
  },
  {
    id: 'ds-deque', topic: '자료구조 · 덱', prompt: '다음 설명에 해당하는 자료구조를 쓰시오.',
    code: '양쪽 끝(앞과 뒤) 모두에서 삽입과 삭제가 O(1)에 가능한 자료구조로, 스택과 큐로 모두 사용할 수 있다.\nJava에서는 ArrayDeque가 대표 구현체이다.',
    answers: ['덱', '데크', 'Deque', '디큐', 'Double Ended Queue', 'Double-Ended Queue'],
    explain: 'Double-Ended Queue의 줄임말이에요. 슬라이딩 윈도우 최댓값, 0-1 BFS 등에 쓰여요.\n면접 답변: 덱은 양쪽 끝에서 삽입과 삭제가 모두 가능한 자료구조로, 스택과 큐의 기능을 모두 제공합니다. 슬라이딩 윈도우 문제나 0-1 BFS처럼 양끝 조작이 필요한 알고리즘에 활용됩니다.',
  },
  {
    id: 'ds-chaining', topic: '자료구조 · 해시 충돌', prompt: '다음 해시 충돌 해결 방식의 이름을 쓰시오.',
    code: '서로 다른 키가 같은 버킷 인덱스로 해싱되면, 그 버킷에 연결 리스트(또는 트리)를 두고 충돌한 원소들을 이어서 저장한다.\nJava의 HashMap이 이 방식을 사용한다.',
    answers: ['체이닝', '분리 연결법', 'Chaining', 'Separate Chaining', '체이닝 기법', '분리연결법'],
    explain: '다른 방식인 개방 주소법은 충돌 시 테이블 안의 다른 빈 칸(선형/제곱 탐사, 이중 해싱)을 찾아 저장해요.\n면접 답변: 해시 충돌 해결 방법에는 체이닝과 개방 주소법이 있습니다. 체이닝은 버킷마다 연결 리스트로 충돌 원소를 저장해 구현이 간단하고, 개방 주소법은 테이블 내 빈 공간을 탐사해 저장해서 캐시 효율이 좋지만 적재율이 높아지면 성능이 급격히 떨어집니다.',
  },
  {
    id: 'ds-open-addressing', topic: '자료구조 · 해시 충돌', prompt: '다음 해시 충돌 해결 방식의 이름을 쓰시오.',
    code: '테이블 크기 7, h(k) = k % 7\n10을 넣으면 인덱스 3에 저장.\n17을 넣으면 인덱스 3이 이미 차 있으므로 4, 5, ... 순서로 다음 빈 칸을 찾아 테이블 배열 안에 직접 저장한다.\n(이 중에서도 한 칸씩 이동하는 방식을 선형 탐사라 한다.)',
    answers: ['개방 주소법', '개방 주소 방식', 'Open Addressing', '오픈 어드레싱', '개방 주소', '개방주소법'],
    explain: '별도 연결 리스트 없이 배열 안에서 빈 칸을 탐사해요. 선형 탐사는 군집화(clustering) 문제가 있어요. Python dict가 이 계열이에요.\n면접 답변: 개방 주소법은 충돌이 나면 해시 테이블 안의 다른 빈 버킷을 탐사해 저장하는 방식으로, 선형 탐사·제곱 탐사·이중 해싱이 있습니다. 추가 메모리가 필요 없고 캐시 친화적이지만 삭제 처리가 까다롭고 적재율이 높으면 성능이 크게 떨어집니다.',
  },
  {
    id: 'ds-heap', topic: '자료구조 · 힙', prompt: '다음 설명에 해당하는 자료구조를 쓰시오.',
    code: '- 완전 이진 트리 형태\n- 부모 노드의 값이 항상 자식 노드보다 크거나 같다(또는 작거나 같다)\n- 최댓값/최솟값을 O(1)에 확인하고, 삽입·삭제는 O(log n)\n- 우선순위 큐(PriorityQueue)의 구현에 사용된다',
    answers: ['힙', 'Heap', '이진 힙', 'Binary Heap'],
    explain: '배열로 구현하면 i번 노드의 자식은 2i+1, 2i+2예요(0-based). 형제끼리는 정렬돼 있지 않아요.\n면접 답변: 힙은 완전 이진 트리 기반으로 부모가 자식보다 항상 크거나(최대 힙) 작은(최소 힙) 자료구조입니다. 최댓값이나 최솟값을 빠르게 꺼낼 수 있어 우선순위 큐 구현에 쓰이며, 삽입과 삭제는 트리 높이만큼인 O(log n)입니다.',
  },
  {
    id: 'ds-heap-insert', topic: '자료구조 · 힙', prompt: '원소가 n개인 힙에 원소 하나를 삽입하는 시간 복잡도를 빅오 표기법으로 쓰시오.',
    code: 'PriorityQueue<Integer> pq = new PriorityQueue<>();\n// 이미 n개가 들어 있음\npq.offer(x);   // 맨 끝에 넣고 부모와 비교하며 위로 올림(sift-up)',
    answers: ['O(log n)', 'O(logn)', 'O(log N)', 'log n', 'logn', 'O(lg n)'],
    explain: '완전 이진 트리의 높이는 log n이고, sift-up은 최대 높이만큼 비교·교환해요.\n면접 답변: 힙 삽입은 마지막 위치에 넣은 뒤 부모와 비교하며 올라가므로 트리 높이인 O(log n)이 걸립니다. 최상위 원소 삭제도 마지막 원소를 루트로 옮겨 내려보내므로 O(log n)입니다.',
  },
  {
    id: 'ds-bst-worst', topic: '자료구조 · 이진 탐색 트리', prompt: '다음처럼 만든 이진 탐색 트리에서 탐색의 시간 복잡도를 빅오 표기법으로 쓰시오.',
    code: '빈 이진 탐색 트리(BST)에 1, 2, 3, 4, ..., n 을 정렬된 순서대로 삽입했다.\n(자가 균형 기능 없음)',
    answers: ['O(n)', 'n', 'On', 'O(N)'],
    explain: '정렬된 순서로 넣으면 모든 노드가 오른쪽 자식으로만 이어져 연결 리스트처럼 편향돼요. 높이가 n이라 탐색도 O(n)이에요.\n면접 답변: 이진 탐색 트리는 평균 O(log n)이지만, 정렬된 데이터를 넣으면 한쪽으로 치우친 편향 트리가 되어 최악 O(n)이 됩니다. 이를 막기 위해 AVL 트리나 레드-블랙 트리 같은 자가 균형 이진 탐색 트리를 사용합니다.',
  },
  {
    id: 'ds-red-black-tree', topic: '자료구조 · 균형 트리', prompt: '다음 설명에 해당하는 자료구조를 쓰시오.',
    code: '- 각 노드가 빨강 또는 검정 색을 가지는 자가 균형 이진 탐색 트리\n- 루트와 리프(NIL)는 검정, 빨강 노드의 자식은 검정\n- 삽입/삭제 후 회전과 색 변경으로 균형을 유지해 최악에도 O(log n)\n- Java의 TreeMap, TreeSet의 내부 구현',
    answers: ['레드 블랙 트리', 'Red-Black Tree', '레드블랙트리', 'Red Black Tree', 'RB Tree', '레드-블랙 트리', 'RBTree'],
    explain: 'AVL 트리는 더 엄격하게 균형을 맞춰 조회가 조금 빠르고, 레드-블랙 트리는 균형 조건이 느슨해 삽입/삭제 시 회전이 적어요.\n면접 답변: 레드-블랙 트리는 노드 색 규칙으로 높이를 제한하는 자가 균형 이진 탐색 트리로, 탐색·삽입·삭제가 모두 최악 O(log n)입니다. AVL보다 균형이 느슨해 삽입·삭제가 빈번한 경우 유리해서 TreeMap이나 HashMap의 트리 버킷에 사용됩니다.',
  },
  {
    id: 'ds-bfs-shortest', topic: '알고리즘 · 그래프 탐색', prompt: '다음 상황에 적합한 그래프 탐색 알고리즘을 쓰시오. (BFS / DFS)',
    code: '미로에서 출발점부터 도착점까지 최소 몇 칸 만에 갈 수 있는지 구하려고 한다.\n모든 이동의 비용(가중치)은 1로 같다.',
    answers: ['BFS', '너비 우선 탐색', 'Breadth First Search', 'Breadth-First Search', '너비우선탐색'],
    explain: 'BFS는 큐를 써서 시작점에서 가까운 노드부터 차례로 방문하므로, 처음 도착했을 때의 거리가 곧 최단 거리예요. DFS는 스택(재귀)을 써서 한 경로를 끝까지 파고들어요.\n면접 답변: BFS는 큐를 이용해 가까운 정점부터 탐색하므로 가중치가 없는 그래프의 최단 경로를 구할 수 있습니다. DFS는 스택이나 재귀로 깊이 우선 탐색하며 경로 탐색, 사이클 검출, 백트래킹에 적합합니다. 둘 다 시간 복잡도는 O(V+E)입니다.',
  },
  {
    id: 'ds-bellman-ford', topic: '알고리즘 · 최단 경로', prompt: '다음 상황에서 다익스트라 대신 사용해야 하는 알고리즘을 쓰시오.',
    code: '한 정점에서 다른 모든 정점까지의 최단 거리를 구하려고 한다.\n그런데 그래프에 음수 가중치 간선이 있고, 음수 사이클이 존재하는지도 판별해야 한다.',
    answers: ['벨만 포드', 'Bellman-Ford', '벨만-포드', '벨만포드', 'Bellman Ford', '벨만 포드 알고리즘'],
    explain: '다익스트라는 "한 번 확정된 최단 거리는 바뀌지 않는다"는 그리디 가정을 하는데, 음수 간선이 있으면 이 가정이 깨져요. 벨만-포드는 모든 간선을 V-1번 완화하고, V번째에도 갱신되면 음수 사이클이 있다고 판단해요. O(VE).\n면접 답변: 다익스트라는 음수 가중치가 없다는 전제에서 가장 가까운 정점을 확정해 나가는 그리디 알고리즘이라 음수 간선이 있으면 오답이 나올 수 있습니다. 음수 간선이 있으면 O(VE)인 벨만-포드를 사용하고, 음수 사이클 존재 여부도 판별할 수 있습니다.',
  },
  {
    id: 'ds-stable-sort', topic: '알고리즘 · 정렬', prompt: '퀵 정렬, 병합 정렬, 힙 정렬 중 안정 정렬(stable sort)인 것을 쓰시오.',
    code: '정렬 전: (김, 30) (이, 25) (박, 30) (최, 25)\n나이 기준 오름차순 정렬 후 같은 나이끼리 원래 순서가 반드시 유지되어야 한다.\n→ (이, 25) (최, 25) (김, 30) (박, 30)',
    answers: ['병합 정렬', '합병 정렬', 'Merge Sort', '머지 소트', '머지 정렬', '병합정렬', 'MergeSort'],
    explain: '병합 정렬은 같은 값이면 왼쪽 원소를 먼저 넣어 순서를 유지해요. 퀵·힙 정렬은 멀리 떨어진 원소를 교환해서 불안정해요. Java의 객체 정렬(Collections.sort)은 안정 정렬인 TimSort를 써요.\n면접 답변: 안정 정렬은 값이 같은 원소의 상대적 순서가 정렬 후에도 유지되는 정렬로, 병합 정렬·삽입 정렬·버블 정렬이 해당합니다. 퀵 정렬과 힙 정렬은 불안정 정렬이며, 여러 기준으로 차례로 정렬할 때 안정성이 중요합니다.',
  },
  {
    id: 'ds-quick-worst', topic: '알고리즘 · 정렬', prompt: '다음 경우 퀵 정렬의 시간 복잡도를 빅오 표기법으로 쓰시오.',
    code: '피벗을 항상 배열의 첫 번째 원소로 고르는 퀵 정렬에\n이미 오름차순으로 정렬된 배열 [1, 2, 3, ..., n]을 입력했다.',
    answers: ['O(n^2)', 'O(n²)', 'n^2', 'n²', 'O(N^2)', 'O(n*n)'],
    explain: '피벗이 항상 최솟값이라 분할이 0개 / n-1개로 치우쳐 n + (n-1) + ... = O(n²)이에요. 평균은 O(n log n)이고, 랜덤 피벗·중앙값 피벗으로 최악을 피해요.\n면접 답변: 퀵 정렬은 평균 O(n log n)이지만 피벗이 계속 최솟값이나 최댓값으로 선택되면 분할이 불균형해져 최악 O(n²)이 됩니다. 병합 정렬과 힙 정렬은 최악에도 O(n log n)을 보장하지만, 퀵 정렬은 캐시 효율이 좋아 실제로는 가장 빠른 경우가 많습니다.',
  },
  {
    id: 'ds-binary-search', topic: '알고리즘 · 이진 탐색', prompt: '이진 탐색을 사용하기 위해 배열이 반드시 만족해야 하는 조건을 한 단어로 쓰시오.',
    code: String.raw`int lo = 0, hi = arr.length - 1;
while (lo <= hi) {
    int mid = (lo + hi) / 2;
    if (arr[mid] == target) return mid;
    else if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
}`,
    answers: ['정렬', '정렬된 상태', 'sorted', '정렬되어 있어야 한다', '정렬된 배열', '정렬됨'],
    explain: '가운데 값과 비교해 절반을 버리려면 데이터가 정렬돼 있어야 해요. 시간 복잡도는 O(log n)이에요.\n면접 답변: 이진 탐색은 정렬된 배열에서 중간값과 비교해 탐색 범위를 절반씩 줄이는 알고리즘으로 O(log n)입니다. 데이터가 정렬되어 있어야 하며, mid 계산 시 오버플로를 막기 위해 lo + (hi - lo) / 2를 쓰기도 합니다.',
  },
  {
    id: 'ds-greedy', topic: '알고리즘 · 그리디', prompt: '다음 설명에 해당하는 알고리즘 설계 기법을 쓰시오.',
    code: '거스름돈 문제에서 500원, 100원, 50원, 10원 동전으로 동전 개수를 최소화하기 위해\n매 단계마다 "지금 당장 가장 큰 동전"을 선택한다.\n이전 선택을 되돌아보지 않고, 매 순간 최선으로 보이는 선택을 한다.',
    answers: ['그리디', '탐욕 알고리즘', 'Greedy', '탐욕법', '그리디 알고리즘', 'Greedy Algorithm'],
    explain: '그리디는 탐욕 선택 속성과 최적 부분 구조가 성립할 때만 최적해를 보장해요. 동전 단위가 1, 3, 4원이고 6원을 만들 때 그리디는 4+1+1(3개)지만 최적은 3+3(2개)이라 DP가 필요해요.\n면접 답변: 그리디 알고리즘은 매 순간 가장 좋아 보이는 선택을 하는 방식으로, 빠르지만 항상 최적해를 보장하지는 않습니다. 동적 계획법은 부분 문제의 결과를 저장해 모든 경우를 고려하므로 그리디가 실패하는 문제에서도 최적해를 구할 수 있습니다.',
  },
  {
    id: 'ds-memoization', topic: '알고리즘 · 동적 계획법', prompt: TERM,
    code: String.raw`long[] memo = new long[100];
long fib(int n) {
    if (n <= 1) return n;
    if (memo[n] != 0) return memo[n];      // 이미 계산했으면 재사용
    return memo[n] = fib(n - 1) + fib(n - 2);
}

이처럼 한 번 계산한 부분 문제의 결과를 저장해 두고 다시 계산하지 않는 기법.`,
    answers: ['메모이제이션', 'Memoization', '메모화'],
    explain: '그냥 재귀면 O(2^n)이지만 메모이제이션을 쓰면 각 n을 한 번씩만 계산해 O(n)이에요. 재귀+메모는 Top-down, 반복문으로 작은 문제부터 채우면 Bottom-up(Tabulation)이에요.\n면접 답변: 메모이제이션은 계산한 결과를 저장해 같은 입력이 다시 들어오면 재사용하는 기법으로, 동적 계획법의 Top-down 방식에 사용됩니다. 동적 계획법은 겹치는 부분 문제와 최적 부분 구조가 있을 때 적용할 수 있습니다.',
  },
  {
    id: 'ds-lru-cache', topic: '자료구조 · LRU 캐시', prompt: 'get/put을 모두 O(1)로 만드는 LRU 캐시를 구현할 때, 해시맵과 함께 사용하는 자료구조를 쓰시오.',
    code: '- 해시맵: key → 노드 위치를 O(1)에 찾음\n- (    ): 최근 사용한 노드를 맨 앞으로 옮기고, 가장 오래된 노드를 맨 뒤에서 O(1)에 제거\n\nJava의 LinkedHashMap(accessOrder = true)이 바로 이 조합이다.',
    answers: ['이중 연결 리스트', 'Doubly Linked List', '양방향 연결 리스트', '이중연결리스트', '양방향 링크드 리스트', '이중 링크드 리스트', 'Double Linked List'],
    explain: '노드를 중간에서 떼어 내려면 이전 노드 포인터가 필요해서 단일이 아닌 이중 연결 리스트를 써요.\n면접 답변: LRU 캐시는 해시맵과 이중 연결 리스트를 조합해 구현합니다. 해시맵으로 노드를 O(1)에 찾고, 접근한 노드를 리스트 앞으로 옮기며, 용량이 차면 리스트 끝의 가장 오래된 노드를 제거해 모든 연산을 O(1)에 처리합니다.',
  },
];

const etc = [
  {
    id: 'etc-singleton', topic: '기타 · 디자인 패턴', prompt: '다음 코드가 구현한 디자인 패턴을 쓰시오.',
    code: String.raw`public class Config {
    private static final Config INSTANCE = new Config();
    private Config() {}
    public static Config getInstance() { return INSTANCE; }
}`,
    answers: ['싱글톤', '싱글턴', 'Singleton', '싱글톤 패턴', 'Singleton Pattern', '싱글턴 패턴'],
    explain: '생성자를 private으로 막고 정적 메서드로 유일한 인스턴스를 제공해요. Spring 빈은 기본 스코프가 싱글톤이에요.\n면접 답변: 싱글톤 패턴은 클래스의 인스턴스를 하나만 만들고 전역에서 공유하는 패턴으로, 설정이나 커넥션 풀처럼 공유 자원에 쓰입니다. 다만 상태를 가지면 멀티스레드 환경에서 동시성 문제가 생기고 테스트가 어려워지므로 무상태로 설계해야 합니다.\n꼬리 질문: Spring 빈이 싱글톤인데 왜 thread-safe 문제가 생길 수 있나요?',
  },
  {
    id: 'etc-strategy', topic: '기타 · 디자인 패턴', prompt: '다음 코드가 구현한 디자인 패턴을 쓰시오.',
    code: String.raw`interface DiscountPolicy { int discount(int price); }
class FixDiscount implements DiscountPolicy { public int discount(int p) { return 1000; } }
class RateDiscount implements DiscountPolicy { public int discount(int p) { return p / 10; } }

class OrderService {
    private final DiscountPolicy policy;      // 실행 시점에 알고리즘을 갈아 끼움
    OrderService(DiscountPolicy policy) { this.policy = policy; }
}`,
    answers: ['전략 패턴', '스트래티지', 'Strategy', 'Strategy Pattern', '전략', '스트래티지 패턴'],
    explain: '알고리즘(할인 정책)을 인터페이스로 캡슐화하고 실행 시점에 교체할 수 있게 해요. OCP와 DIP를 지키는 대표 패턴이에요.\n면접 답변: 전략 패턴은 동일한 목적의 알고리즘들을 인터페이스로 추상화하고 런타임에 교체할 수 있게 하는 패턴입니다. 클라이언트 코드를 수정하지 않고 새 전략을 추가할 수 있어 개방-폐쇄 원칙을 지킬 수 있습니다.',
  },
  {
    id: 'etc-observer', topic: '기타 · 디자인 패턴', prompt: '다음 설명에 해당하는 디자인 패턴을 쓰시오.',
    code: '유튜브 채널(주체)에 새 영상이 올라오면, 채널을 구독한 모든 구독자(관찰자)에게 자동으로 알림이 간다.\n한 객체의 상태가 바뀌면 의존하는 객체들에게 통지되는 1:N 의존 관계를 정의하는 패턴.',
    answers: ['옵저버', '옵저버 패턴', 'Observer', 'Observer Pattern', '관찰자 패턴'],
    explain: 'Spring의 ApplicationEvent/@EventListener, 자바스크립트 addEventListener 등이 이 아이디어예요.\n면접 답변: 옵저버 패턴은 주체의 상태 변화를 등록된 관찰자들에게 자동으로 알리는 1:N 의존 관계 패턴입니다. 주체와 관찰자의 결합도를 낮출 수 있어 이벤트 처리 시스템에 많이 사용됩니다.',
  },
  {
    id: 'etc-factory', topic: '기타 · 디자인 패턴', prompt: '다음 코드가 구현한 디자인 패턴을 쓰시오.',
    code: String.raw`class NotifierFactory {
    static Notifier create(String type) {
        switch (type) {
            case "email": return new EmailNotifier();
            case "sms":   return new SmsNotifier();
            default: throw new IllegalArgumentException(type);
        }
    }
}
// 클라이언트는 new EmailNotifier()를 직접 호출하지 않는다.
Notifier n = NotifierFactory.create("sms");`,
    answers: ['팩토리', '팩토리 패턴', 'Factory', 'Factory Pattern', '팩토리 메서드', '팩토리 메서드 패턴', 'Factory Method', 'Simple Factory', '심플 팩토리'],
    explain: '객체 생성 로직을 한곳에 모아, 클라이언트가 구체 클래스를 몰라도 되게 해요.\n면접 답변: 팩토리 패턴은 객체 생성 로직을 별도 클래스나 메서드로 분리해 클라이언트가 구체 클래스에 의존하지 않도록 하는 패턴입니다. 생성할 객체 종류가 바뀌어도 클라이언트 코드는 수정하지 않아도 됩니다.',
  },
  {
    id: 'etc-proxy', topic: '기타 · 디자인 패턴', prompt: '다음 설명에 해당하는 디자인 패턴을 쓰시오.',
    code: '실제 객체 대신 같은 인터페이스를 구현한 대리 객체를 클라이언트에게 주고,\n대리 객체가 접근 제어·지연 로딩·로깅·트랜잭션 처리 등을 한 뒤 실제 객체에 요청을 위임한다.\n예: Spring AOP의 @Transactional, JPA의 지연 로딩 엔티티',
    answers: ['프록시', '프록시 패턴', 'Proxy', 'Proxy Pattern', '대리자 패턴'],
    explain: 'Spring은 @Transactional이 붙은 빈을 프록시로 감싸서, 메서드 호출 앞뒤로 트랜잭션 시작/커밋을 넣어요. 같은 클래스 내부 호출은 프록시를 거치지 않아 트랜잭션이 안 걸리는 이유예요.\n면접 답변: 프록시 패턴은 실제 객체 앞에 대리 객체를 두어 접근 제어나 부가 기능을 추가하는 패턴입니다. Spring AOP와 @Transactional이 프록시 기반이라, 같은 클래스 안에서 메서드를 직접 호출하면 프록시를 거치지 않아 트랜잭션이 적용되지 않습니다.',
  },
  {
    id: 'etc-adapter', topic: '기타 · 디자인 패턴', prompt: '다음 코드가 구현한 디자인 패턴을 쓰시오.',
    code: String.raw`// 우리 시스템이 기대하는 인터페이스
interface PaymentGateway { void pay(int won); }

// 외부 라이브러리 (수정 불가, 인터페이스가 다름)
class ForeignPayApi { void sendMoney(double dollar) { /* ... */ } }

class ForeignPayXxx implements PaymentGateway {
    private final ForeignPayApi api = new ForeignPayApi();
    public void pay(int won) { api.sendMoney(won / 1300.0); }
}`,
    answers: ['어댑터', '어댑터 패턴', 'Adapter', 'Adapter Pattern', '어뎁터 패턴', '어뎁터'],
    explain: '호환되지 않는 인터페이스를 중간에서 변환해 함께 동작하게 해요. 110V/220V 변환 플러그와 같은 원리예요. Spring MVC의 HandlerAdapter도 이 패턴이에요.\n면접 답변: 어댑터 패턴은 호환되지 않는 인터페이스를 가진 클래스를 클라이언트가 기대하는 인터페이스로 변환해 주는 패턴입니다. 기존 코드나 외부 라이브러리를 수정하지 않고 재사용할 수 있습니다.',
  },
  {
    id: 'etc-git-rebase', topic: '기타 · Git', prompt: '빈칸에 들어갈 Git 명령어(서브커맨드)를 쓰시오.',
    code: 'feature 브랜치에서 작업 중인데 main에 새 커밋이 생겼다.\nmerge 커밋을 만들지 않고, 내 커밋들을 main의 최신 커밋 뒤로 다시 적용해 히스토리를 일직선으로 만들고 싶다.\n\n$ git switch feature\n$ git (    ) main',
    answers: ['rebase', 'git rebase', '리베이스'],
    explain: 'merge는 두 브랜치를 합치는 merge 커밋을 남기고 기존 히스토리를 보존해요. rebase는 커밋을 새로 만들어(해시 변경) 히스토리를 깔끔하게 하지만, 이미 공유(push)된 브랜치를 rebase하면 협업자와 충돌이 생겨요.\n면접 답변: merge는 두 브랜치의 히스토리를 보존하며 병합 커밋을 만들고, rebase는 내 커밋들을 대상 브랜치 끝에 재적용해 선형 히스토리를 만듭니다. rebase는 커밋 해시가 바뀌므로 이미 원격에 공유된 브랜치에는 사용하지 않는 것이 원칙입니다.',
  },
  {
    id: 'etc-msa', topic: '기타 · 아키텍처', prompt: TERM,
    code: '하나의 큰 애플리케이션(모놀리식)을 회원, 주문, 결제 등 비즈니스 기능 단위의 작은 서비스로 나누고,\n각 서비스가 독립적으로 배포·확장되며 자신만의 DB를 가지고 API(HTTP, 메시지 큐)로 통신하는 아키텍처.',
    answers: ['MSA', '마이크로서비스 아키텍처', 'Microservice Architecture', 'Microservices Architecture', '마이크로서비스', '마이크로 서비스 아키텍처', 'Microservices'],
    explain: '장점: 독립 배포, 부분 확장, 장애 격리, 기술 스택 자유. 단점: 분산 트랜잭션, 네트워크 지연, 운영·모니터링 복잡도.\n면접 답변: MSA는 애플리케이션을 독립적으로 배포 가능한 작은 서비스들로 나누는 아키텍처로, 서비스별 확장과 장애 격리가 쉽습니다. 반면 서비스 간 통신 비용, 분산 트랜잭션, 운영 복잡도가 커지므로 규모가 작은 초기 서비스는 모놀리식이 더 효율적일 수 있습니다.',
  },
  {
    id: 'etc-tdd', topic: '기타 · 테스트', prompt: '다음 개발 방법론의 이름을 영문 약자로 쓰시오.',
    code: '1. Red: 실패하는 테스트를 먼저 작성한다.\n2. Green: 테스트를 통과하는 최소한의 코드를 작성한다.\n3. Refactor: 중복을 제거하고 코드를 개선한다.\n이 짧은 사이클을 반복하며 개발한다.',
    answers: ['TDD', 'Test Driven Development', '테스트 주도 개발', 'Test-Driven Development'],
    explain: '테스트가 설계 도구 역할을 하고 회귀 버그를 막아 줘요. 초기 개발 속도는 느려질 수 있어요.\n면접 답변: TDD는 테스트를 먼저 작성하고 이를 통과하는 코드를 구현한 뒤 리팩터링하는 Red-Green-Refactor 사이클로 개발하는 방법론입니다. 요구사항을 명확히 하고 리팩터링을 안전하게 할 수 있지만, 초기 작성 비용이 든다는 단점이 있습니다.',
  },
  {
    id: 'etc-container', topic: '기타 · 인프라', prompt: '다음 설명에 해당하는 가상화 방식을 쓰시오. (가상 머신 / 컨테이너)',
    code: '- 별도의 게스트 OS 없이 호스트 OS의 커널을 공유한다.\n- 프로세스 수준으로 격리(namespace, cgroup)되어 수 초 안에 실행되고 용량이 작다.\n- Docker가 대표적인 도구이다.',
    answers: ['컨테이너', 'Container', '도커 컨테이너', 'Docker Container'],
    explain: 'VM은 하이퍼바이저 위에 게스트 OS 전체를 올려 격리가 강하지만 무겁고, 컨테이너는 커널을 공유해 가볍지만 격리 수준은 VM보다 약해요.\n면접 답변: 가상 머신은 하이퍼바이저 위에 게스트 OS를 통째로 올려 강한 격리를 제공하지만 무겁고 부팅이 느립니다. 컨테이너는 호스트 OS 커널을 공유하며 프로세스 단위로 격리하기 때문에 가볍고 빠르게 실행되어, 동일한 실행 환경을 어디서나 재현하기 좋습니다.',
  },
  {
    id: 'etc-ci', topic: '기타 · CI/CD', prompt: TERM,
    code: '개발자들이 코드 변경을 하루에도 여러 번 공유 저장소(main)에 병합하고,\n병합할 때마다 자동으로 빌드와 테스트를 실행해 문제를 빨리 발견하는 개발 관행.\n(GitHub Actions, Jenkins 등으로 구성)',
    answers: ['CI', '지속적 통합', 'Continuous Integration', '지속적인 통합'],
    explain: 'CI는 자동 빌드·테스트로 통합을 자주 하는 것, CD는 그 결과물을 자동으로 배포 가능한 상태로 만들거나(Continuous Delivery) 실제 운영까지 자동 배포하는 것(Continuous Deployment)이에요.\n면접 답변: CI는 코드를 자주 병합하고 병합마다 자동으로 빌드와 테스트를 실행해 통합 문제를 조기에 발견하는 것입니다. CD는 통과한 결과물을 자동으로 배포 가능한 상태로 만들거나 운영 환경까지 자동 배포하는 것으로, 둘을 합쳐 배포 주기를 짧고 안정적으로 만듭니다.',
  },
];

export const CS_SYSTEM = [...os, ...db, ...ds, ...etc];
