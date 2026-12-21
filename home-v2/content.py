# 연혁·대표 소개·캐릭터 문구 (KO/EN). 날짜는 한국 시간, itch 공개일은 itch 페이지 기준.
IT = 'https://k-gamer.itch.io/'
HISTORY = [  # (날짜, 분류, ko 제목, ko 본문, en 제목, en 본문, 링크)
    ('2026.12.21', 'UPDATE', '「분식집」 첫날 찾아온 첫 단골', '첫 영업 날, 처음 온 동네 손님이 금방 다시 와서 “늘 먹던 걸로요.” 해요. 아까 그 손님이 좋아하던 음식을 기억해서 내주면 시간이 3초 늘어나요.', 'Snack Bar: your first regular, on day one', 'On your very first day, the first neighbor who stopped by comes back soon and asks for “the usual.” Remember what they liked and serve it to earn 3 extra seconds.', IT + 'bunsikjip'),
    ('2026.12.20', 'UPDATE', '「야, 너 가렸어!」 한 컷만 다시 찍기', '완성한 사진띠에서 마음에 안 드는 컷 하나를 골라 그 컷만 다시 찍을 수 있어요. 처음부터 다시 찍지 않아도 돼요.', 'Hey, You Blocked Me!: retake one shot', 'Not happy with one frame? Pick it from your finished photo strip and retake just that shot, no need to start over.', IT + 'hey-you-blocked-me'),
    ('2026.12.19', 'GAME', '아홉 번째 게임 「야, 너 가렸어!」', '네 컷 사진을 찍는데 꼭 누가 남의 얼굴을 가려요. 친구들을 옆으로 밀어 자리를 잡아 주고, 다 같이 잘 나온 순간에 셔터를 눌러 보세요.', 'Game #9: Hey, You Blocked Me!', 'Someone always ends up blocking a face in the four-cut photo booth. Slide your friends into place and hit the shutter when everyone is in the shot.', IT + 'hey-you-blocked-me'),
    ('2026.12.18', 'UPDATE', '「호떡 굽기」 쭈욱 늘리기 · 「격파왕」 오늘의 수련', '호떡 굽기에 찹쌀떡을 길게 쭈욱 늘리는 보너스가 생겼어요. 격파왕은 날마다 ‘오늘의 수련’ 도장 칸이 열리고, 받아친 공으로 판자를 깨면 도장이 찍혀요.', 'Hotteok Flip: stretchy bonus · Board Breaker: daily training', 'Hotteok Flip has a new bonus where you stretch chewy rice cake as far as it goes. Board Breaker opens a fresh “Today’s Training” stamp each day: break a board with a returned ball to earn it.', IT + 'hotteok-flip'),
    ('2026.12.17', 'STORE', '토스 앱에 「김밥 지켜」 출시', '김밥 가디언즈가 「김밥 지켜」라는 이름으로 토스 앱 안에 들어갔어요. 토스에서 따로 설치하지 않고 바로 할 수 있어요.', 'Gimbap Guardians in the Toss app', 'Gimbap Guardians now runs inside Toss, a popular Korean finance app. Play it right in the app, no install needed.', 'https://tossminiapp.com/s/LY6sCrh9'),
    ('2026.12.16', 'UPDATE', '「분식집」 여행객 루와 매운 참치 김쌈', '영업을 시작하면 여행객 루가 첫 손님으로 찾아와요. 루가 주문한 매운 참치 김쌈을 만들어 건네 보세요.', 'Korean Snack Bar: a spicy tuna wrap for Lou', 'Traveler Lou is your first customer when you open the shop. Make a spicy tuna wrap and serve it to Lou.', IT + 'bunsikjip'),
    ('2026.12.16', 'UPDATE', '「제기차기 챔피언」 내 최고 기록', '한 판을 마치고 다시 들어오면 시작 화면에서 내 최고 연속 기록을 볼 수 있어요. 이번엔 한 번 더 차 볼까요?', 'Jegi Kick Champion: beat your best', 'After you’ve played a round, your best streak appears on the start screen. Can you keep the jegi up for one more kick?', IT + 'jegi-champion-prototype'),
    ('2026.12.15', 'UPDATE', '「김밥 가디언즈」 첫 웨이브 기록', '빠른 시작에서 첫 웨이브가 끝나면 김밥을 몇 조각 지켰는지와 같은 난이도의 내 최고 기록을 함께 보여 줘요.', 'Gimbap Guardians: first-wave record', 'After the first wave in Quick Play, see how many kimbap pieces you saved and compare it with your best on that difficulty.', IT + 'gimbap-guardians'),
    ('2026.12.14', 'UPDATE', '「칼퇴 슛」 빗나간 자리가 보여요', '종이가 빗나가면 날아간 자리가 잠깐 옅게 남아서, 어디로 샜는지 바로 알 수 있어요. 퇴근하면 “다음엔 실수 한 번 줄여 봐요!”처럼 다음 목표도 한 줄 알려 줘요.', 'Clock-Out Toss: see where you missed', 'A missed throw leaves a faint mark for a moment, so you can see where it went. After each shift you get one line for next time, like “Next shift: one fewer miss!”', IT + 'office-paper-toss'),
    ('2026.12.13', 'UPDATE', '「분식집」 오늘의 단골 주문', '하루 동안 누구에게나 똑같은 단골 주문이 나와요. 기억해서 맞히면 ‘오늘 내준 한 상’에 도장이 찍히고, 한 상 카드로 저장할 수 있어요.', 'Snack Bar: Today’s Regular Order', 'Everyone gets the same regular’s order for the whole day. Remember it, get it right, and today’s serving shelf gets a stamp you can save as a card.', IT + 'bunsikjip'),
    ('2026.12.13', 'UPDATE', '「격파왕」 연속 격파', '공을 놓치기 전까지 연달아 깬 판자를 세어 줘요. 끝나면 “다음엔 N장!” 목표와 함께, 처음보다 몇 장 더 깼는지도 보여 줘요.', 'Board Breaker: break streaks', 'Counts the boards you break in a row before you drop the ball. At the end you get a “next time” target and see how many more you broke than your first run.', IT + 'gyeokpawang'),
    ('2026.12.13', 'STORE', '「칼퇴 슛」 마이크로소프트 스토어 출시', '이제 윈도우 PC의 마이크로소프트 스토어에서도 무료로 받아 퇴근 직전의 한 판을 즐길 수 있어요.', 'Clock-Out Toss on Microsoft Store', 'Now on the Microsoft Store too. Grab it free on your Windows PC for one last toss before clocking out.', 'https://apps.microsoft.com/detail/9N890H2FL1TX'),
    ('2026.12.12', 'GAME', '여덟 번째 게임 「제기차기 챔피언」', '설날 놀이 제기차기를 작은 게임으로 만들었어요. 옛날 아이들은 엽전을 한지로 감싼 제기를 겨울, 특히 설에 많이 찼대요. 발끝에서 제기가 한 번 더 뜨면 어느새 다음 숫자를 세고 있어요.', 'Game #8: Jegi Kick Champion', 'A little game about jegichagi, a traditional Seollal (Korean Lunar New Year) pastime. Kids once made the jegi by wrapping a coin in hanji paper. The jegi pops off your foot, and you’re already counting the next kick.', IT + 'jegi-champion-prototype'),
    ('2026.12.07', 'UPDATE', '「호떡 굽기」 연말 엽서', '한 판 끝나면 오늘 구운 기록이 겨울 엽서가 돼요. ‘연말 엽서 공유’로 친구에게 보내고, 출출하면 ‘떡볶이도 곁들이기’로 분식집에 들러 보세요.', 'Hotteok Flip: winter postcards', 'Finish a day and your score turns into a winter postcard. Tap “Share winter postcard” to send it, or “Add some tteokbokki” to drop by the snack bar.', IT + 'hotteok-flip'),
    ('2026.12.06', 'UPDATE', '「칼퇴 슛」 연습 한 번', '움직이는 휴지통 앞에서 졌다고 처음부터 다시 할 필요 없어요. 그 통에 연습 슛을 한 번 던져 보고 다시 도전하세요. 점수엔 안 들어가요.', 'Clock-Out Toss: one practice throw', 'Missed the moving bin? Take one practice shot at the same bin before you try again. It doesn’t count toward your score.', IT + 'office-paper-toss'),
    ('2026.12.05', 'UPDATE', '「격파왕」 한 장 더 · 「분식집」 새 주문', '격파왕은 띠마다 지난번 기록을 기억하고 “지난번보다 한 장 더!”를 목표로 보여 줘요. 분식집엔 “튀김, 국물에 찍어 주세요” 손님이 왔어요.', 'Board Breaker: one more board · Snack Bar: a new order', 'Board Breaker now remembers your best for each belt and asks for “one more board than last time.” And a new regular at the snack bar wants their fried snacks dipped in sauce.', IT + 'gyeokpawang'),
    ('2026.12.04', 'UPDATE', '단골이 기억하는 목욕탕, 바비와 나눠 먹는 꼬다리', '때밀이 손님은 그날 얼마나 시원했는지에 따라 나가며 하는 말이 달라지고, 다시 오면 지난번에 민 곳을 기억해요. 김밥 가디언즈는 한 판 끝나면 바비와 단무지·달걀 꼬다리를 나눠 먹어요.', 'Regulars who remember, and a kimbap end to share', 'Korean Body Scrub regulars now say goodbye based on how good the scrub felt, and remember where you scrubbed last time. In Gimbap Guardians, you split the kimbap ends with Babi after each round.', IT + 'sonmat-scrub-house'),
    ('2026.12.03', 'STORE', '마이크로소프트 스토어 출시', '김밥 가디언즈와 목욕탕 때밀이가 심사를 통과해 MS 스토어에 올라갔어요. 윈도우 PC에서 무료로 내려받을 수 있어요.', 'Now on the Microsoft Store', 'Gimbap Guardians and Korean Body Scrub passed certification and are live on the Microsoft Store, free for Windows PCs.', 'https://apps.microsoft.com/detail/9NG0DLZDN98S'),
 ('2026.12.03', 'UPDATE', '「호떡 굽기」 철판 네 개로', '손님 줄이 길어지면 철판이 셋, 넷으로 늘어나요. 폰을 눕혀 가로로도 하고, 뒤집을 때마다 손끝에 ‘톡’ 진동이 와요.', 'Hotteok Flip: up to four griddles', 'When the line gets long, a third and fourth griddle open up. Play sideways on your phone, and feel a little tap every time you flip.', IT + 'hotteok-flip'),
 ('2026.12.02', 'GAME', '일곱 번째 게임 「호떡 굽기」', '반죽을 꾹 누르고 노릇해지면 뒤집는 75초 철판 게임. 바비가 호떡을 건네며 새 홈페이지 첫 화면도 맡았어요.', 'Game #7: Hotteok Flip', 'Press, wait for golden, flip. A 75-second griddle game — and Babi now greets you on our homepage with one in hand.', IT + 'hotteok-flip'),
 ('2026.12.02', 'STORE', '마이크로소프트 스토어 심사 시작', '김밥 가디언즈와 목욕탕 때밀이를 윈도우용으로 포장해 MS 스토어에 제출했어요. 지금 심사를 받고 있어요.', 'Microsoft Store review', 'Gimbap Guardians and Korean Body Scrub were packaged for Windows and submitted. Both are in certification now.', None),
 ('2026.11.30', 'CHARACTER', '김밥 캐릭터 「김바비」 탄생', '김밥의 ‘밥’에서 이름을 딴 김밥 한 조각, 바비. 도시락 끝자리에서 “네 몫이야.” 하고 빈 칸을 밀어 주는 친구가 블랑체의 얼굴이 됐어요.', 'Meet Kim Babi', 'A slice of kimbap named after the “bap” (rice) in kimbap. The last piece in the lunchbox corner — the one that says “Saved you some.” — became the face of Blanche.', '#babi'),
 ('2026.11.25', 'GAME', '「격파왕」 · 「김치 만들기」 동시 출시', '송판 깨는 벽돌깨기와 할머니랑 하는 김장. 하루에 두 가게를 열었어요.', 'Board Breaker + Kimchi Making', 'A taekwondo-board breakout and a kimchi day with Grandma. Two shops opened on the same night.', IT + 'gyeokpawang'),
 ('2026.11.24', 'GAME', '네 번째 게임 「분식집」', '“늘 먹던 걸로요.” 단골 메뉴를 기억해 내는 순발력 게임.', 'Game #4: Korean Snack Bar', '“The usual, please.” A quick-reflex game about remembering your regulars.', IT + 'bunsikjip'),
 ('2026.11.24', 'STORE', '토스 앱인토스 검토 요청', '토스 앱 안에서도 우리 게임을 만날 수 있도록 앱인토스에 등록하고 검토를 요청했어요.', 'Apps in Toss review', 'We registered with Apps in Toss so our games can live inside the Toss app, and asked for review.', None),
 ('2026.11.22', 'GAME', '세 번째 게임 「목욕탕 때밀이」', '단골손님 등을 천천히 밀고, 쉬는 시간엔 맥반석 달걀. 동네 목욕탕을 그대로 옮겼어요.', 'Game #3: Korean Body Scrub', 'A slow, gentle scrub for a regular — and a baked egg on your break. The neighborhood bathhouse, as it is.', IT + 'sonmat-scrub-house'),
 ('2026.11.15', 'GAME', '두 번째 게임 「칼퇴 슛」', '오늘 일은 여기까지. 구긴 종이를 휴지통에 던지는, 퇴근 직전의 그 기분.', 'Game #2: Clock-Out Toss', 'That’s it for today. Toss the crumpled paper into the bin — the feeling right before you clock out.', IT + 'office-paper-toss'),
 ('2026.11.08', 'STORE', '원스토어 원플레이 입점', '김밥 가디언즈가 원스토어 원플레이에서 판매를 시작했어요. 처음으로 itch 밖 스토어에 나갔어요.', 'ONE store OnePlay', 'Gimbap Guardians went on sale on ONE store’s OnePlay — our first store beyond itch.io.', None),
 ('2026.11.03', 'STUDIO', '첫 거절, 그리고 다짐', '한 게임 포털에서 “전반적인 품질이 부족하다”는 답을 받았어요. 그날부터 새 게임을 내기 전엔 직접 끝까지 해 보면서, 누르기 불편한 곳이나 중간에 막히는 곳을 찾아 고치기로 했어요.', 'First rejection, first promise', 'A game portal told us the overall quality wasn’t there yet. Since that day, we play every new game to the end ourselves before release, hunting down awkward taps and spots where you get stuck.', None),
 ('2026.11.02', 'STUDIO', '사업자 등록', '게임 개발 업종으로 사업자 등록을 마쳤어요. 블랑체가 정식 회사가 됐어요.', 'Officially a company', 'Registered as a game development business. Blanche became a real company.', None),
 ('2026.11.01', 'STUDIO', '블랑체 스튜디오 시작', '“바쁜 사람들이 잠깐 웃고 갈 수 있는 게임을 만들자.” 대표 한 사람이 작은 게임 회사를 시작했어요.', 'Blanche Studio begins', '“Let’s make games busy people can smile at for a minute.” One founder started a tiny game company.', None),
 ('2026.10.31', 'GAME', '첫 게임 「김밥 가디언즈」 itch.io 공개', '개미떼로부터 소풍 김밥을 지키는 타워디펜스. 모든 이야기는 이 김밥 한 줄에서 시작됐어요.', 'Game #1: Gimbap Guardians on itch.io', 'A tower defense about saving your picnic kimbap from ants. Everything started with this one roll.', IT + 'gimbap-guardians'),
]
TAGS = {'GAME': ('출시', 'RELEASE'), 'STORE': ('스토어', 'STORE'), 'CHARACTER': ('캐릭터', 'CHARACTER'), 'STUDIO': ('스튜디오', 'STUDIO'), 'UPDATE': ('업데이트', 'UPDATE')}
FOUNDER = {
 'ko': dict(kicker='FROM THE FOUNDER', title='추억 한 판.',
   body=['블랑체의 게임은 모두 추억에서 시작했습니다.',
         '아버지 손을 잡고 따라가던 동네 목욕탕, 친구들과 떡볶이 한 접시를 나눠 먹던 분식집, 김밥 싸 들고 가족과 떠난 소풍, 학교 끝나고 호호 불며 사 먹던 호떡, 온 가족이 둘러앉아 다 같이 하던 김장.',
         '누구나 마음 한쪽에 하나쯤 품고 있는 그 장면들을, 하나씩 게임으로 만들기 시작했습니다.',
         '출근길 지하철 몇 정거장, 점심 먹고 남은 10분. 바쁜 하루 속 짧은 틈에 가볍게 한 판 하면서, 그때 그 기분을 잠깐 떠올리셨으면 좋겠습니다. 설치도, 결제도, 긴 설명도 없이요.'],
   sign='블랑체 스튜디오 대표 백승헌'),
 'en': dict(kicker='FROM THE FOUNDER', title='A ROUND OF MEMORIES.',
   body=['Every Blanche game starts with a memory.',
         'The neighborhood bathhouse I followed my father to, holding his hand. The snack bar where my friends and I split one plate of tteokbokki. Family picnics with kimbap packed for the road. Hotteok after school, blown on because it was too hot to hold. The whole family sitting in a circle, making kimchi together.',
         'Most of us carry a scene like that somewhere. So I started turning them into games, one by one.',
         'A few subway stops, ten minutes left after lunch. In the short gaps of a busy day, I hope a quick round brings that feeling back for a moment. No install, no payment, no long tutorial.'],
   sign='Brad Baek, Founder, Blanche Studio'),
}
COSTUMES = [  # (파일, ko 이름, ko 한 줄, en 이름, en 한 줄)
 ('sopung-hotteok-640.webp', '호떡집 바비', '갓 구운 호떡, 뜨거우니까 조심!', 'Hotteok stand', 'Fresh off the griddle. Careful, it’s hot!'),
 ('sp-bath.svg', '목욕탕 바비', '양머리 수건은 국룰, 초록 때밀이 타월은 필수.', 'Bathhouse', 'Towel sheep-ears on, green scrub mitt ready.'),
 ('sp-picnic.svg', '소풍 가는 바비', '체크 돗자리 펴고, 밀짚모자 쓰고. 김밥이 제일 빛나는 날.', 'Picnic day', 'Checkered mat, straw hat. Kimbap’s big day.'),
 ('sp-break.svg', '격파왕 바비', '머리띠 질끈. 송판 한 장 더 깨면 다음 띠!', 'Board breaker', 'Headband tied. One more board to the next belt!'),
 ('sp-kimchi.svg', '김장 바비', '빨간 고무장갑 끼고 배추 네 포기 완료.', 'Kimchi day', 'Red rubber gloves on, four cabbages done.'),
 ('sp-office.svg', '칼퇴 바비', '넥타이 느슨하게, 오늘 일은 여기까지.', 'Clock-out', 'Tie loosened. That’s it for today.'),
 ('sp-snack.svg', '분식집 바비', '떡꼬치 들고 깜짝. “이거 제 거 맞죠?”', 'Snack bar', 'Rice-cake skewer in hand. “Is this mine?”'),
 ('sp-jegi.svg', '제기차기 바비', '설날엔 제기 한 판. 몇 번까지 찰 수 있을까?', 'Jegi kicker', 'A Seollal classic. How many kicks can you land?'),
 ('sp-blocked.svg', '네컷 바비', '잠깐, 내 얼굴 보여? 그럼 브이!', 'Photo booth', 'Wait, can you see me? Okay, peace!'),
]
FACES = [('welcome', '반가워', 'Hi!'), ('joy', '신나', 'Yay'), ('proud', '뿌듯', 'Proud'), ('surprise', '깜짝', 'Whoa'), ('relief', '휴', 'Phew'),
         ('sleepy', '졸려', 'Sleepy'), ('tears', '울컥', 'Teary'), ('anger', '부글', 'Grr'), ('fluster', '당황', 'Uh-oh'), ('rest', '쉬는 중', 'Resting')]
COSTUME_GAME = {'sopung-hotteok-640.webp': 'hotteok-flip', 'sp-bath.svg': 'sonmat-scrub-house', 'sp-picnic.svg': 'gimbap-guardians', 'sp-break.svg': 'gyeokpawang',
                'sp-kimchi.svg': 'kimchi-making', 'sp-office.svg': 'office-paper-toss', 'sp-snack.svg': 'bunsikjip', 'sp-jegi.svg': 'jegi-champion', 'sp-blocked.svg': 'hey-you-blocked-me'}
SEC = {'ko': dict(story_kick='OUR STORY — SINCE 2026.10', story='걸어온 길', story_sub='김밥 한 줄에서 시작해 아홉 번째 가게까지. 블랑체가 지나온 날들이에요.',
                  ward_kick='THE WARDROBE', ward='아홉 가게의 바비', ward_sub='게임마다 옷을 갈아입고 출근해요. 눌러서 그 가게로 가 보세요.',
                  faces='표정 모음', story_go='보기'),
       'en': dict(story_kick='OUR STORY — SINCE 2026.10', story='Our Story', story_sub='From one roll of kimbap to our ninth shop. Every step so far.',
                  ward_kick='THE WARDROBE', ward='Nine Shops, Nine Fits', ward_sub='Babi changes outfits for every game. Tap one to visit that shop.',
                  faces='Faces', story_go='See')}

CONTACT_LABEL = {"ko": "문의", "en": "Contact"}
