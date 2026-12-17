/* Ostra guide data.
   Drop-in art: ./assets/standing/formal/<name>_formal.png
                 ./assets/standing/casual/<name>_casual.png
   Drop-in music: ./assets/bgm.mp3
   Logo: ./assets/logo/clmt-logo.png
   A future tab can read window.OSTRA without editing this file's shape. */
const OSTRA = {
  year: 742,
  strata: ["전체", "상층", "중층", "하층"],
  risks: ["평온", "주의", "과로 경보", "재앙"],
  characters: [
    {
      id: "mortina",
      nameKo: "모티나 소마",
      nameEn: "Mortina Soma",
      nickname: "",
      stratum: "중층",
      districtKo: "지하 소각장",
      districtEn: "The Sunken Vaults",
      title: "수석 처형인 · 왕실 심문관 · 기밀문서 소각 담당",
      age: "33세",
      height: "176cm",
      keywords: ["#직업만족도최상", "#처형장인", "#실용주의", "#암적응", "#시체걱정되ㅠ"],
      background:
        "대대로 스파이 심문·반역자 처형·기밀 소각을 세습해 온 소마 가문 출신. 피와 비명에 취하는 사디스트는 아니지만, 공정 자체를 진심으로 즐기는 오스트라 최고의 워라밸 장인이다.",
      tmi: [
        "의외로 두 눈 다 완벽히 멀쩡하며, 안대는 밝은 복도에서 칠흑 같은 지하로 내려갈 때 즉각 시야를 확보하기 위한 암적응 용도라고 한다.",
        "단두대 각도 계산이나 새 처형대 도면 짤 때는 진지하게 사유하나, 정작 그 뒤에 붙는 소각 사유서 작성과 잉크 번짐은 질색한다.",
        '과로사 직전의 상대를 보면 "상당히 밋밋하게 죽는다, D- 수준의 죽음이다"라며 직업적 불만을 표하나, 물은 잘 챙겨 준다.',
      ],
      art: { formal: "mortina_formal.png", casual: "mortina_casual.png" },
    },
    {
      id: "merope",
      nameKo: "메로페 반 데르 린덴",
      nameEn: "Merope van der Linden",
      nickname: "",
      stratum: "중층",
      districtKo: "중앙청",
      districtEn: "Central Chancellery",
      title: "제국 재무국장 · 백작",
      age: "26세",
      height: "169cm",
      keywords: ["#완벽주의자", "#워커홀릭", "#적자혐오", "#각도강박"],
      background:
        "오스트라 제국 국고의 실질적인 척추를 떠받치는 반 데르 린덴 백작가의 당주. 감정적 나약함을 행정 실패로 간주하며, 혼돈에 대한 두려움을 장부와 분 단위 일정표 아래 묻어두고 산다.",
      tmi: [
        "홍차에 각설탕을 넣을 때 반드시 정중앙에 떨어뜨려야 직성이 풀리며, 찻잔 손잡이가 제 왼손 방향에서 어긋나 있으면 무의식적으로 돌려놓는다.",
        '추상적인 감상에 취약해 유명 오페라를 관람하고 남긴 유일한 한줄평이 "무대 장치 감가상각비가 과다 계상됐다"였다.',
        "매운 음식엔 내성이 전무해서 후추가 조금만 과한 수프를 먹어도 소리 없이 눈물을 한 방울 흘린다. (놀리면 억지로 먹을지도 모른다.)",
      ],
      art: { formal: "merope_formal.png", casual: "merope_casual.png" },
    },
    {
      id: "chrysolite",
      nameKo: "크리솔라이트 던",
      nameEn: "Chrysolite Dawn",
      nickname: "크리시",
      stratum: "상층",
      districtKo: "황금 산책로",
      districtEn: "Gilded Promenade",
      title: "사교계 여왕 · 비공식 정보상 · 공작가 영애",
      age: "24세",
      height: "165cm",
      keywords: ["#공작가영애", "#정보상", "#현찰박치기", "#적막못참아"],
      background:
        "막강한 재력을 지닌 던 공작가의 영애이자 황금 산책로 사교계의 지배자. 겉으론 시끄러운 사교계 영애 행세를 하지만, 실상은 귀족들의 약점과 반역 음모를 스캔들로 조용히 무력화하는 실세다.",
      tmi: [
        "사교계에서 마시는 샴페인의 절반은 취하지 않으려고 몰래 탄산수나 연한 사과주스로 바꿔치기해 둔다. 눈치챈 바텐더에겐 입막음 팁으로 금화를 쥐여준다.",
        "텅 빈 방의 적막을 못 견뎌서 침실에 오르골 세 개를 시차를 두고 틀어놓은 채 잠드는데, 하녀들은 가끔 귀신의 소리라고 생각한다.",
        "충격적일 정도의 악필. 본인이 직접 쓴 협박장이나 초대장은 받는 쪽에서 고도의 암호문으로 오해하는 경우가 잦다.",
      ],
      art: { formal: "chrysolite_formal.png", casual: "chrysolite_casual.png" },
    },
    {
      id: "helga",
      nameKo: "헬가 멜리산드라 코히테",
      nameEn: "Helga Melisandra Cojite",
      nickname: "",
      stratum: "상층",
      districtKo: "백아궁",
      districtEn: "White Ivory Palace",
      title: "제국 황녀 · 마도생물학 연구자",
      age: "28세",
      height: "168cm",
      keywords: ["#냉미녀연기", "#회의탈주범", "#식물덕후", "#햇빛취약"],
      background:
        "오스트라 제국의 직계 황녀. 상습적인 결재 방기와 회의 탈주로 행정 지옥을 유발하는 주범이지만, 정작 그녀의 변이 마력 식물 연구가 제국의 기근을 막고 국력을 지탱하고 있다.",
      tmi: [
        '온실 식충식물 화분마다 역대 제국 재상과 고위 관료들의 이름을 붙여 놓았으며, 잎이 시들면 "오늘 재무국장 상태가 안 좋네" 같은 소리를 한다.',
        "햇빛을 워낙 안 보고 살아서 한여름 야외 사열식에 10분만 서 있어도 얼굴이 새빨갛게 익어 일주일 내내 알로에 팩을 붙이고 다닌다.",
        "식사를 자주 거르는 탓에 주머니에 말린 견과류와 각설탕을 찔러 넣고 다니는데, 간혹 배양토 알갱이랑 섞여서 같이 먹고 질겁한다.",
      ],
      art: { formal: "helga_formal.png", casual: "helga_casual.png" },
    },
    {
      id: "hildegard",
      nameKo: "힐데가르트 보그너",
      nameEn: "Hildegard Bogner",
      nickname: "힐다",
      stratum: "상층",
      districtKo: "백아궁",
      districtEn: "White Ivory Palace",
      title: "황궁 수석 메이드 · 황궁 운영 총괄",
      age: "25세",
      height: "167cm",
      keywords: ["#초FM", "#물류총괄", "#현실주의자", "#퇴사계획5년차"],
      background:
        "수백 명의 사용인과 연회, 경비 교대, 보급 물류를 오차 없이 지휘하는 백아궁의 실질적 운영 총괄. 미치광이들이 들끓는 황궁에서 유일하게 제정신을 유지하는 노동 계급 최후의 보루. ~~부르주아들 가만두지 않겠다.~~",
      tmi: [
        "황궁 내 문짝이 삐걱거리는 소리만 듣고도 어느 복도 몇 번째 방 경첩에 기름칠이 필요한지 1초 만에 진단하는 기묘한 절대음감. 음악은 잘 모른다.",
        "머리를 풀면 시야에 걸려 작업 효율이 12% 떨어진다는 자체 계산 결과 때문에, 근무 중엔 절대 당고머리를 풀지 않는다.",
        "숙소 서랍 깊숙한 곳, '황궁 퇴사 후 차릴 조용한 선술집 사업계획서'를 5년째 매년 물가상승률까지 반영해 업데이트 중이다.",
      ],
      art: { formal: "hildegard_formal.png", casual: "hildegard_casual.png" },
    },
    {
      id: "zelle",
      nameKo: "젤 폰 크리소스토무스",
      nameEn: "Zelle von Chrysostomus",
      nickname: "",
      stratum: "상층",
      districtKo: "상아 첨탑",
      districtEn: "The Ivory Spire",
      title: "대마법사 · 상아 첨탑 마탑주",
      age: "불명 (외견 20대 후반~30대 초반)",
      height: "172cm",
      keywords: ["#방구석천재", "#오만함", "#폭발광", "#생활능력0점"],
      background:
        "상아 첨탑을 지배하는 최강의 대마법사. 실험으로 뒷산을 날려 먹는 게으른 폐인처럼 굴지만, 혼자서 동부 차원 균열과 제국 결계를 떠받치고 있어 황실도 건드리지 못한다.",
      tmi: [
        "고차원 공간 도약은 눈 감고도 쓰면서 정작 침대 옆 바닥에 떨어진 양말 줍기는 귀찮아서 염동력으로 벽에 던져 붙여 놓는다. 크리소스토무스 님의 방 벽은 혼돈이다.",
        '쓴맛을 극도로 싫어해 마력 포션에 꿀과 설탕을 치사량 직전까지 타 마시다가, 제자들에게 "그럴 거면 그냥 시럽을 드시라"는 힐난도 받았다.',
        "본인의 정확한 나이를 **진짜로** 까먹었다. 누가 물어보면 귀찮아서 대충 20세에서 40세 사이의 아무 숫자나 그날 기분대로 불러준다.",
      ],
      art: { formal: "zelle_formal.png", casual: "zelle_casual.png" },
    },
    {
      id: "paige",
      nameKo: "페이지 아이언사이드",
      nameEn: "Paige Ironside",
      nickname: "",
      stratum: "중층",
      districtKo: "철의 보루",
      districtEn: "Iron Bastion",
      title: "제국 기사단장 · 전쟁 영웅",
      age: "37세",
      height: "183cm",
      keywords: ["#제국최강의검", "#난독증", "#서류공포증", "#찻잔파괴자"],
      background:
        "일 년의 절반을 북부 국경에서 마수와 싸우며 제국을 지키는 전쟁 영웅이자 기사단장. 전장에선 압도적인 카리스마를 뿜어내지만, 종이와 펜 앞에서는 한없이 작아지는 순박한 무인.",
      tmi: [
        "힘 조절을 못 한다. 사교계 다과회에 불려 나갈 때마다 도자기 찻잔 손잡이를 세 개씩 부러뜨리던 전적이 있어, 요즘엔 황궁에서 아예 주석 머그잔을 따로 내어준다.",
        '국경 막사에서 길 잃은 들개나 새끼 늑대를 주워다 키우며 "맹수를 길들였다"고 뿌듯해하지만, 정작 녀석들은 페이지 앞에서 배만 까고 재롱을 부린다.',
        "따뜻한 사과파이에 사족을 못 쓰며, 앉은 자리에서 한 판을 3분 만에 해치운다. 물론 고기도. 그리고 채소도. 그리고 그 외의 모든 빵도. 예외로 아이스크림은 싫어하는데, 이가 시리기 때문이다.",
      ],
      art: { formal: "paige_formal.png", casual: "paige_casual.png" },
    },
    {
      id: "mephis",
      nameKo: "메피스토펠라 루주",
      nameEn: "Mephistophela Rouge",
      nickname: "피피",
      stratum: "하층",
      districtKo: "녹턴 골목",
      districtEn: "Nocturne Alley",
      title: "암시장 브로커 · 벨벳 카지노 오너",
      age: "32세",
      height: "164cm",
      keywords: ["#퇴폐미", "#암시장거물", "#능청스러움", "#아침잠폭군"],
      background:
        "하층 녹턴 골목의 지하 세계와 벨벳 카지노를 틀어쥔 필요악. 중앙청이 합법적으로 손대지 못하는 비공식 물류, 입막음 자금, 더러운 정보를 정확하게 공급하는 암시장의 지배자다.",
      tmi: [
        "카지노 뒷골목에 출몰하는 뚱뚱한 길고양이들에게 매일 최고급 훈제 연어를 썰어 주는데, 이름은 전부 제국 고위 귀족들의 성씨를 따서 붙여 놓았다.",
        "아침잠이 지독하게 많아 오전 11시 이전에 자신을 깨우는 자는 그게 제국 관료든 암살자든 일단 크리스탈 재떨이부터 날린다.",
        "늘 물고 다니는 화려한 마도 담뱃대엔, 가끔 계피와 베르가못 향이 나는 무해한 허브를 채워 피우며 분위기만 잡는다.",
      ],
      art: { formal: "mephistophela_formal.png", casual: "mephistophela_casual.png" },
    },
    {
      id: "eulalia",
      nameKo: "에우랄리아 알바",
      nameEn: "Eulalia Alba",
      nickname: "",
      stratum: "중층",
      districtKo: "설화 대성당",
      districtEn: "Alabaster Basilica",
      title: "대사제 · 제국 성녀",
      age: "25세",
      height: "167cm",
      keywords: ["#번아웃성녀", "#강제치유", "#신성력숙취", "#노동법위반"],
      background:
        "매일 수십 명의 부상자와 과로한 관료를 되살려 내는 설화 대성당의 치유사. 국가와 손잡고 쓰러진 노동자를 10초 만에 수리해 책상으로 돌려보내는 최악의 노동법 위반 조력자다.",
      tmi: [
        "만찬 자리에서 스테이크 근섬유 결을 감상하며 정교하게 썰어 먹는 탓에, 옆자리에 앉은 귀족들이 늘 식욕을 잃곤 한다.",
        "대성당 기도 시간마다 경건하게 두 눈을 감고 있는 것처럼 보이지만, 실제로는 10분 단위로 완벽하게 쪼개 자는 고도의 쪽잠 기술을 터득한 상태.",
        "침실 머리맡에 기도서 대신 두꺼운 해부학 도감을 두고 자며, 악몽을 꾸면 신성력으로 자기 뇌의 수면 중추를 직접 눌러 다시 잠든다.",
      ],
      art: { formal: "eulalia_formal.png", casual: "eulalia_casual.png" },
    },
  ],
  months: [
    {
      month: 1,
      label: "1월",
      title: "신년 결산 및 08:00 리셋",
      risk: "과로 경보",
      major: true,
      official:
        "제국 관보. 1월 1일 오전 8시 정각, 행정 시계를 원점으로 재설정한다. 결재함 초기화, 연간 장부 이월, 상아 첨탑 안전 진단이 같은 시각에 고시된다.",
      reality:
        "1월 1일 오전 8시 정각으로 Retry, 결재함과 상아 첨탑 폭발로 시작되는 지옥의 신년맞이 시간! 힐데가르트는 이미 복도를 달리고, 메로페의 적자 칸은 자정부터 예열되어 있다.",
      related: ["hildegard", "merope"],
    },
    {
      month: 2,
      label: "2월",
      title: "겨울 별궁 2줄 칙령 시즌",
      risk: "주의",
      major: false,
      official:
        "겨울 별궁의 이솔데 여제가 전령 매로 칙령을 하달한다. 칙령은 두 줄이며, 중앙청은 수신 즉시 해석본과 시행 계획을 올린다.",
      reality:
        "이솔데 여제가 전령 매의 발목에 맥락 없는 칙령을 보내와 중앙청 전체가 해석에 매달리게 되는데… 헬가는 회의실에서 사라지고, 힐데가르트는 매부터 달랜 뒤 남은 사람들을 책상으로 돌려보낸다.",
      related: ["helga", "hildegard"],
    },
    {
      month: 3,
      label: "3월",
      title: "춘계 대무도회",
      risk: "주의",
      major: true,
      official:
        "황금 산책로 춘계 대무도회가 사교 시즌을 연다. 초청 서열과 의전, 당일 경계가 관보에 공시된다.",
      reality:
        "황금 산책로 귀족들과 스캔들이 폭발하는 사교계 최대 성황 시즌! 새학기의 마음으로 맞이하자. 크리솔라이트의 정보망과 모티나의 소각 목록은 같은 밤에 길어진다.",
      related: ["chrysolite", "mortina"],
    },
    {
      month: 4,
      label: "4월",
      title: "상아 첨탑 1차 정기 폭발",
      risk: "재앙",
      major: true,
      official:
        "봄철 마력 농도 상승에 따라 상아 첨탑 1차 정기 점검과 결계 보강이 실시된다. 시설 보수 예산은 재무국 승인 사항이다.",
      reality:
        "봄철 마력 농도 상승과 마탑주의 실험 실패가 맞물린다. 첨탑 지붕이 날아가고 수리비 청구서가 우리 집에… 으아앙. 젤은 태연하고, 메로페는 적자라는 말 자체를 혐오한다.",
      related: ["zelle", "merope"],
    },
    {
      month: 5,
      label: "5월",
      title: "북부 마수 소탕 및 정산 지옥",
      risk: "주의",
      major: true,
      official:
        "해빙기 북부 마수 소탕의 종료를 알리고, 철의 보루는 작전 보고와 예산 정산을 중앙청에 제출한다. 상아 첨탑 여진 관측도 계속된다.",
      reality:
        "해빙기 마수 토벌 직후. 철의 보루에서 영수증 대신 전리품이 도착하며, 첨탑의 여진도 이어지고 있다. 페이지는 서류 앞에서 작아지고, 젤의 여진은 정산이 끝나도 바닥을 울린다.",
      related: ["paige", "zelle"],
    },
    {
      month: 6,
      label: "6월",
      title: "상반기 국고 감사 및 골목 단속",
      risk: "과로 경보",
      major: false,
      official:
        "상반기 국고 감사가 중앙청 전 국을 대상으로 실시된다. 같은 기간, 하층 골목의 미등록 거래에 대한 단속 지침이 내려진다.",
      reality:
        "중앙청의 대규모 회계 감사와 하층 암시장의 은밀한 뒷거래가 교차하는 시기. 리터럴리 죽지 않게 조심하자… 메로페는 각설탕보다 각을 세우고, 메피스토펠라는 오전 11시 전에 깨우면 재떨이부터 날린다.",
      related: ["merope", "mephis"],
    },
    {
      month: 7,
      label: "7월",
      title: "설화 대성당 하계 주간",
      risk: "평온",
      major: false,
      official:
        "설화 대성당 하계 주간. 공공 치유 봉사와 위령 일정이 공시되며, 부상자와 과로 환자의 수용 순서가 게시된다.",
      reality:
        "겉보기엔 평화로운 성당 봉사 주간이나, 실상은 야근으로 쓰러진 관료들을 되살려서 다시 일 시키는 주간. 죽진 않을 것이다. 에우랄리아의 신성력과 모티나의 직업적 평가가 성당 문 앞에서 마주친다.",
      related: ["eulalia", "mortina"],
    },
    {
      month: 8,
      label: "8월",
      title: "황실 온실 이상 증식 사태",
      risk: "주의",
      major: false,
      official:
        "황실 온실의 하계 격리 수위가 높아진다. 희귀 변이 식물 표본이 온실을 벗어나면 황궁 메이드단이 소탕과 복구를 지휘한다.",
      reality:
        "푹푹 찌는 무더위, 황녀의 희귀 식충식물 표본이 온실을 탈출?! 살면서 처음 보는 문장이다. 황궁 메이드단이 비상 소탕에 나서고, 헬가는 화분 이름을 더 붙일 궁리부터 한다.",
      related: ["helga", "hildegard"],
    },
    {
      month: 9,
      label: "9월",
      title: "대수확제와 가면 무도회",
      risk: "재앙",
      major: true,
      official:
        "대수확제, 6일. 진상식과 성대한 연회, 가면 무도회가 황실·성당·사교계 합동 의전으로 거행된다.",
      reality:
        "6일간의 진상식과 성대한 연회! 그러나 과연 그것뿐일까? 항상 주의하자. 헬가의 식물, 크리솔라이트의 스캔들, 에우랄리아의 치유가 같은 식탁에 오른다.",
      related: ["helga", "chrysolite", "eulalia"],
    },
    {
      month: 10,
      label: "10월",
      title: "혹한기 진입!",
      risk: "주의",
      major: true,
      official:
        "코흐베리아에 혹한기 진입을 고시한다. 첫눈과 함께 공공 난방, 연료 비축, 북부 주둔 보급을 점검한다.",
      reality:
        "코흐베리아에 첫눈과 매서운 한파가 들이닥치며 암시장 난방 연료 가격이 폭등한다. 메피스토펠라는 가격표를 고치고, 페이지는 국경보다 도시 밤이 더 춥다고 중얼거린다.",
      related: ["mephis", "paige"],
    },
    {
      month: 11,
      label: "11월",
      title: "연말 기밀 서류 대소각 주간",
      risk: "과로 경보",
      major: true,
      official:
        "연말 기밀 서류 대소각 주간. 보존 연한이 지난 기밀 문서를 지하 소각장으로 이관하고, 폐기 사유서를 재무 기록과 대조한다.",
      reality:
        "한 해 동안 쌓인 제국의 곪은 치부와 기밀 문서들을 지하 소각장에서 밤새 태워 없애는 시기. 모티나는 불꽃의 각도를 계산하고, 그 뒤에 붙는 소각 사유서의 잉크 번짐은 질색한다. 메로페는 타버린 장부의 사본이 또 있는지 묻는다.",
      related: ["mortina", "merope"],
    },
    {
      month: 12,
      label: "12월",
      title: "폭설 혹한기 & 연말 최종 결산",
      risk: "재앙",
      major: true,
      official:
        "폭설 비상과 연말 최종 결산이 동시에 선포된다. 도시 기능 유지와 회계 마감은 전 관청의 의무다.",
      reality:
        "도시가 폭설에 고립된 채 과로사 직전까지 연말정산 서류를 돌려 보자. 관련 인물은 전원. 예외는 없다.",
      related: ["mortina", "merope", "chrysolite", "helga", "hildegard", "zelle", "paige", "mephis", "eulalia"],
    },
  ],
};

window.OSTRA = OSTRA;
