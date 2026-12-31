import type { Lang } from '@/lib/i18n';

export type PolicyItem = {
	question: string;
	answer: string;
	questionEn?: string;
	answerEn?: string;
};

export type PolicyBlock = {
	heading?: string;
	headingEn?: string;
	paragraphs?: string[];
	paragraphsEn?: string[];
	items?: PolicyItem[];
};

export type Policy = {
	slug: string;
	title: string;
	titleEn?: string;
	intro: string;
	introEn?: string;
	blocks: PolicyBlock[];
};

/** A policy as it should be rendered in one language. */
export type LocalizedPolicy = {
	slug: string;
	title: string;
	intro: string;
	blocks: {
		heading?: string;
		paragraphs?: string[];
		items?: { question: string; answer: string }[];
	}[];
};

export const policies: Policy[] = [
	{
		slug: 'من-نحن',
		title: 'من نحن',
		titleEn: 'About us',
		intro: 'مخاوير العين — حيث يلتقي التراث الأصيل بالأناقة العصرية، من قلب البحرين إلى أناقتكِ الراقية.',
		introEn:
			'Makhaweer Al Ain — where authentic heritage meets modern elegance, from the heart of Bahrain to the elegance you wear.',
		blocks: [
			{
				heading: 'قصتنا',
				headingEn: 'Our story',
				paragraphs: [
					'نؤمن بأن كل قطعة ملابس هي أكثر من مجرد قماش؛ إنها انعكاس لروح المرأة، ومرآة لتراثها الغني، وحلمٌ بأنوثة لا تعرف حدوداً.',
					'لا نقدم مجرد مخاوير، بل ننسج قصصاً من وحي التراث، نستلهم من عبق الماضي ونعيد تقديمه بلمسة عصرية أنيقة تجعلكِ محط الأنظار في كل مناسبة.',
				],
				paragraphsEn: [
					'We believe every garment is more than fabric: it is a reflection of a woman’s spirit, a mirror of her rich heritage, and a dream of femininity that knows no limits.',
					'We do not simply offer makhaweer; we weave stories inspired by heritage, drawing on the spirit of the past and presenting it with a refined modern touch that makes you the centre of attention at every occasion.',
				],
			},
			{
				heading: 'اهتمامنا بالتفاصيل',
				headingEn: 'Our attention to detail',
				paragraphs: [
					'كل تصميم هو رحلة بحد ذاته، تجمع بين دقة التفاصيل، وجمال الألوان، وفخامة الأقمشة، لتضمن لكِ حضوراً يليق بتميزكِ.',
				],
				paragraphsEn: [
					'Every design is a journey in itself, bringing together precise detailing, beautiful colours and luxurious fabrics, so your presence is as distinctive as you are.',
				],
			},
		],
	},
	{
		slug: 'الشروط-والأحكام',
		title: 'الشروط والأحكام',
		titleEn: 'Terms and conditions',
		intro:
			'أهلاً بك في مخاوير العين، وجهتك الأولى للمخاوير الفاخرة. يسعدنا أن تستكشفي مجموعتنا. لضمان تجربة تسوق سلسة وممتعة للجميع، يرجى تخصيص لحظة لمراجعة شروطنا وأحكامنا الشاملة. استخدامك لموقعنا يعني موافقتك الكاملة وتفهمك لهذه الإرشادات. نحن ملتزمون بالشفافية وبناء علاقة ثقة مع عملائنا الكرام.',
		introEn:
			'Welcome to Makhaweer Al Ain, your first destination for luxury makhaweer. We are delighted that you are exploring our collection. To keep the shopping experience smooth and enjoyable for everyone, please take a moment to review our full terms and conditions. By using our website you confirm that you accept these guidelines in full and understand them. We are committed to transparency and to building a relationship of trust with our valued customers.',
		blocks: [
			{
				heading: 'فهم منتجاتنا وتوفرها',
				headingEn: 'Understanding our products and availability',
				paragraphs: [
					'في مخاوير العين، نفخر بتقديم تشكيلة مختارة من المخاوير عالية الجودة. نسعى جاهدين للحفاظ على مستويات مخزون دقيقة عبر واجهتنا الرقمية.',
					'يرجى ملاحظة أن جميع قطعنا الجميلة تخضع للتوافر. في حالة عدم توفر قطعة اخترتها بعد تقديم طلبك، سنقوم بإبلاغك فورًا وسنعمل معك لإيجاد بديل مناسب أو تقديم استرداد كامل للمبلغ.',
				],
				paragraphsEn: [
					'At Makhaweer Al Ain we take pride in offering a carefully selected range of high-quality makhaweer. We work hard to keep accurate stock levels across our online store.',
					'Please note that all our pieces are subject to availability. If a piece you have chosen becomes unavailable after you place your order, we will let you know straight away and will work with you to find a suitable alternative or issue a full refund.',
				],
			},
			{
				heading: 'معلومات التسعير والدفع',
				headingEn: 'Pricing and payment information',
				paragraphs: [
					'نسعى جاهدين للحفاظ على أسعارنا تنافسية وتعكس الجودة الاستثنائية لمخاويرنا. يرجى العلم أن الأسعار قابلة للتغيير دون إشعار مسبق، وسيتم تحديث أي تغييرات على موقعنا في الوقت المناسب.',
					'نوصي بمراجعة صفحات المنتجات لمعرفة أحدث الأسعار قبل إتمام عملية الشراء. جميع الأسعار مدرجة بالعملة المحلية ولا تشمل الضرائب المطبقة أو رسوم الشحن ما لم يُذكر خلاف ذلك.',
				],
				paragraphsEn: [
					'We work hard to keep our prices competitive and reflective of the exceptional quality of our makhaweer. Please note that prices may change without prior notice, and any changes will be updated on our website in good time.',
					'We recommend checking the product pages for the latest prices before completing your purchase. All prices are listed in the local currency and do not include applicable taxes or shipping fees unless stated otherwise.',
				],
			},
			{
				heading: 'دقة طلبك ومسؤوليتك',
				headingEn: 'Order accuracy and your responsibility',
				paragraphs: [
					'لضمان وصول طلبك إليك دون أي مشاكل، نرجو منك مراجعة جميع المعلومات المقدمة عند إتمام عملية الدفع بعناية. العميل هو المسؤول الوحيد عن دقة التفاصيل مثل عناوين الشحن، ومعلومات الاتصال، واختيارات المنتجات.',
					'المراجعة المزدوجة لهذه التفاصيل قبل تأكيد الشراء تساعدنا في تسريع طلبك ومنع أي تأخير محتمل أو مشاكل في التسليم. إذا أدركت أنك ارتكبت خطأ بعد تقديم طلبك، يرجى الاتصال بفريق دعم العملاء لدينا على الفور.',
				],
				paragraphsEn: [
					'To make sure your order reaches you without any problems, please review all the information you provide at checkout carefully. The customer is solely responsible for the accuracy of details such as shipping addresses, contact information and product selections.',
					'Checking these details twice before confirming your purchase helps us process your order faster and prevents any potential delay or delivery problem. If you realise you have made a mistake after placing your order, please contact our customer support team immediately.',
				],
			},
			{
				heading: 'سياسة الإرجاع والاستبدال',
				headingEn: 'Return and exchange policy',
				paragraphs: [
					'نحن نتفهم أن اختيار المخاوير المثالية تجربة شخصية. نظرًا لطبيعة منتجاتنا وللحفاظ على أعلى معايير الجودة والنظافة، يرجى ملاحظة أن جميع المبيعات تعتبر نهائية، ولا تقبل مخاوير العين الإرجاع أو الاستبدال إلا في الحالات الاستثنائية الموضحة في سياسة الاسترجاع والاستبدال.',
				],
				paragraphsEn: [
					'We understand that choosing the perfect makhaweer is a personal experience. Because of the nature of our products, and to preserve the highest standards of quality and hygiene, please note that all sales are final: Makhaweer Al Ain does not accept returns or exchanges except in the exceptional cases set out in the return and exchange policy.',
				],
			},
			{
				heading: 'التواصل معنا',
				headingEn: 'Contact us',
				paragraphs: [
					'إذا كانت لديك أي أسئلة حول الشروط والأحكام، يسعدنا تواصلك معنا عبر واتساب على الرقم 97339342005 أو عبر البريد الإلكتروني makhaweeraleen@gmail.com.',
				],
				paragraphsEn: [
					'If you have any questions about these terms and conditions, we would be glad to hear from you on WhatsApp at 97339342005 or by email at makhaweeraleen@gmail.com.',
				],
			},
		],
	},
	{
		slug: 'سياسة-الخصوصية',
		title: 'سياسة الخصوصية',
		titleEn: 'Privacy policy',
		intro:
			'في مخاوير العين، ندرك تمامًا مدى أهمية خصوصيتكم وسرية معلوماتكم الشخصية. نحن ملتزمون بأعلى معايير الشفافية والأمان في التعامل مع البيانات التي تشاركونها معنا. توضح هذه السياسة كيف نجمع ونستخدم ونحمي ونشارك معلوماتكم، مع تأكيد حرصنا الدائم على حماية حقوقكم.',
		introEn:
			'At Makhaweer Al Ain we fully understand how important your privacy and the confidentiality of your personal information are. We are committed to the highest standards of transparency and security in handling the data you share with us. This policy explains how we collect, use, protect and share your information, and confirms our constant commitment to protecting your rights.',
		blocks: [
			{
				heading: 'ما هي البيانات التي نجمعها؟',
				headingEn: 'What data do we collect?',
				paragraphs: [
					'المعلومات الشخصية: عند تقديم طلب أو التواصل معنا، قد نطلب منكم معلومات مثل الاسم، وعنوان البريد الإلكتروني، ورقم الهاتف، وعنوان الشحن. هذه المعلومات ضرورية لإتمام طلباتكم والتواصل معكم وتقديم دعم مخصص.',
					'معلومات الاستخدام: نجمع معلومات حول كيفية تفاعلكم مع موقعنا، مثل الصفحات التي تزورونها والمنتجات التي تتصفحونها، للمساعدة في فهم اهتماماتكم وتقديم تجربة أكثر ملاءمة.',
					'معلومات تقنية: نسجل بعض المعلومات التقنية تلقائيًا مثل نوع المتصفح ونظام التشغيل ومعلومات الجهاز، لتحسين أداء موقعنا وتشخيص المشكلات التقنية.',
					'ملفات تعريف الارتباط (Cookies): نستخدم ملفات تعريف الارتباط لتذكر تفضيلاتكم وتشغيل سلة التسوق وتحسين تجربتكم العامة. يمكنكم التحكم في إعدادات ملفات تعريف الارتباط من خلال متصفحكم.',
				],
				paragraphsEn: [
					'Personal information: when you place an order or contact us, we may ask for information such as your name, email address, phone number and shipping address. This information is necessary to complete your order, communicate with you and provide personalised support.',
					'Usage information: we collect information about how you interact with our website, such as the pages you visit and the products you browse, to help us understand your interests and offer a more relevant experience.',
					'Technical information: we automatically record some technical information such as browser type, operating system and device information, to improve our website’s performance and diagnose technical problems.',
					'Cookies: we use cookies to remember your preferences, run the shopping cart and improve your overall experience. You can control cookie settings through your browser.',
				],
			},
			{
				heading: 'كيف نستخدم معلوماتكم؟',
				headingEn: 'How do we use your information?',
				paragraphs: [
					'نستخدم البيانات التي نجمعها لعدة أغراض أساسية تهدف جميعها إلى خدمتكم بشكل أفضل: تجهيز الطلبات وتوصيلها، معالجة المدفوعات، خدمة العملاء، تحسين الموقع، وإرسال تحديثات عن الطلبات.',
				],
				paragraphsEn: [
					'We use the data we collect for several essential purposes, all of which are aimed at serving you better: preparing and delivering orders, processing payments, customer service, improving the website, and sending you order updates.',
				],
			},
			{
				heading: 'حماية بياناتكم ومشاركتها',
				headingEn: 'Protecting and sharing your data',
				paragraphs: [
					'نتخذ إجراءات أمنية مناسبة لحماية معلوماتكم الشخصية من الوصول غير المصرح به أو الفقدان أو سوء الاستخدام. لا نبيع بياناتكم الشخصية لأطراف ثالثة، ولا نشاركها إلا مع مزودي الخدمات الضروريين لإتمام طلبكم أو عند وجود التزام قانوني.',
				],
				paragraphsEn: [
					'We take appropriate security measures to protect your personal information from unauthorised access, loss or misuse. We do not sell your personal information to third parties, and we share it only with the service providers needed to complete your order, or where we are required to by law.',
				],
			},
			{
				heading: 'حقوقكم',
				headingEn: 'Your rights',
				paragraphs: [
					'يحق لكم طلب الاطلاع على بياناتكم الشخصية أو تصحيحها أو حذفها، ولأي استفسار حول الخصوصية تواصلوا معنا عبر البريد الإلكتروني makhaweeraleen@gmail.com.',
				],
				paragraphsEn: [
					'You have the right to request access to your personal information, its correction or its deletion. For any privacy enquiry, contact us by email at makhaweeraleen@gmail.com.',
				],
			},
		],
	},
	{
		slug: 'سياسة-الشحن-والتوصيل',
		title: 'سياسة الشحن والتوصيل',
		titleEn: 'Shipping and delivery policy',
		intro:
			'في مخاوير العين، نفخر بتقديم تجربة تسوق استثنائية تبدأ باختيار أجمل تصاميم المخاوير وتنتهي بوصولها إليكم بكل سهولة وأمان. ندرك أهمية وصول طلبياتكم في الوقت المناسب وبحالة ممتازة، لذا وضعنا لكم سياسة شحن وتوصيل واضحة تضمن لكم راحة البال.',
		introEn:
			'At Makhaweer Al Ain we are proud to offer an exceptional shopping experience that begins with choosing the most beautiful makhaweer designs and ends with them reaching you easily and safely. We know how much it matters that your orders arrive on time and in perfect condition, so we have set out a clear shipping and delivery policy that gives you peace of mind.',
		blocks: [
			{
				heading: 'مناطق الشحن والتوصيل',
				headingEn: 'Shipping and delivery areas',
				paragraphs: [
					'نلتزم في مخاوير العين بتوفير خدمة توصيل سريعة وموثوقة تشمل جميع أرجاء مملكة البحرين، بالإضافة إلى امتداد خدماتنا لتشمل دول مجلس التعاون الخليجي.',
					'داخل مملكة البحرين: عادةً ما تستغرق عملية التوصيل ما بين 2 إلى 4 أيام عمل.',
					'لدول مجلس التعاون الخليجي: تتراوح مدة التوصيل عادةً ما بين 5 إلى 7 أيام عمل، مع ضمان العناية الفائقة بكل شحنة.',
				],
				paragraphsEn: [
					'At Makhaweer Al Ain we are committed to fast, reliable delivery across the whole of the Kingdom of Bahrain, and our service also extends to the Gulf Cooperation Council countries.',
					'Within the Kingdom of Bahrain: delivery usually takes between 2 and 4 working days.',
					'To GCC countries: delivery usually takes between 5 and 7 working days, with the utmost care taken with every shipment.',
				],
			},
			{
				heading: 'رسوم الشحن',
				headingEn: 'Shipping fees',
				paragraphs: [
					'تختلف تكاليف الشحن بناءً على المنطقة الجغرافية والعنوان المحدد للتوصيل. ستكونون على علم تام بتكلفة الشحن قبل إتمام عملية الدفع، حيث سيتم عرضها بوضوح في صفحة إتمام الطلب.',
				],
				paragraphsEn: [
					'Shipping costs vary depending on the region and the specific delivery address. You will know the shipping cost in full before completing your payment, as it is shown clearly on the checkout page.',
				],
			},
			{
				heading: 'الرسوم الجمركية والضرائب — دول الخليج',
				headingEn: 'Customs duties and taxes — Gulf countries',
				paragraphs: [
					'أي رسوم جمركية أو ضرائب قد تُفرض على الطلب عند وصوله إلى بلد العميل هي رسوم خارجية تحددها الجهات المختصة وفقًا للأنظمة واللوائح المعمول بها في كل دولة. يتحمل العميل مسؤولية سداد هذه الرسوم، ولا تتحمل مخاوير العين مسؤوليتها.',
				],
				paragraphsEn: [
					'Any customs duties or taxes that may be charged on an order when it reaches the customer’s country are external charges set by the competent authorities under the regulations in force in each country. The customer is responsible for paying these charges, and Makhaweer Al Ain does not bear responsibility for them.',
				],
			},
			{
				heading: 'نحن هنا لخدمتكم',
				headingEn: 'We are here to help',
				paragraphs: [
					'في مخاوير العين، رضاؤكم هو أولويتنا. إذا كانت لديكم أي أسئلة بخصوص الشحن والتوصيل، تواصلوا معنا عبر واتساب على الرقم 97339342005.',
				],
				paragraphsEn: [
					'At Makhaweer Al Ain your satisfaction is our priority. If you have any questions about shipping and delivery, contact us on WhatsApp at 97339342005.',
				],
			},
		],
	},
	{
		slug: 'سياسة-الاسترجاع-والاستبدال',
		title: 'سياسة الاسترجاع والاستبدال',
		titleEn: 'Return and exchange policy',
		intro:
			'في مخاوير العين، نؤمن بأن تجربة التسوق يجب أن تكون سلسة ومريحة قدر الإمكان، حتى بعد وصول المنتجات إليك. ندرك أهمية الثقة التي تضعها فينا عند اختيارك لمنتجاتنا، ولذلك وضعنا سياسة استرجاع واستبدال واضحة ومدروسة بعناية لضمان رضاك التام.',
		introEn:
			'At Makhaweer Al Ain we believe shopping should be as smooth and comfortable as possible, even after your products arrive. We understand the trust you place in us when you choose our products, so we have set out a clear, carefully considered return and exchange policy to ensure your complete satisfaction.',
		blocks: [
			{
				heading: 'شروط الاسترجاع',
				headingEn: 'Return conditions',
				paragraphs: [
					'نظراً للطبيعة الخاصة بالمنتجات التي نقدمها، فإننا لا نقبل عمليات الاسترجاع إلا في حالات استثنائية ومحددة لضمان أعلى معايير الجودة والسلامة لجميع عملائنا.',
					'كما نود التنبيه إلى أنه لا يمكن إلغاء الطلب بعد إتمام الطلب ودفع قيمته، وذلك لأن تجهيز المخور يبدأ مباشرة بعد تأكيد الدفع.',
				],
				paragraphsEn: [
					'Because of the special nature of the products we offer, we do not accept returns except in specific, exceptional cases, in order to guarantee the highest standards of quality and safety for all our customers.',
					'Please also note that an order cannot be cancelled once it has been completed and paid for, because preparation of the makhoura starts as soon as the payment is confirmed.',
				],
			},
			{
				heading: 'شروط الاستبدال: ضمان جودة لا هوادة فيها',
				headingEn: 'Exchange conditions: an uncompromising quality guarantee',
				paragraphs: [
					'في حين أن الاسترجاع غير متاح بشكل عام، فإننا ملتزمون بضمان وصول المنتجات إليكم بحالة ممتازة. لذلك يسرنا أن نقدم لك خيار الاستبدال في الحالات التالية:',
					'وجود عيب مصنعي واضح: إذا اكتشفت أي عيوب تصنيعية في المنتج الذي استلمته، فإننا على استعداد تام لاستبداله بمنتج جديد مطابق.',
					'خطأ في الطلب من جانبنا: في حال قمنا بشحن منتج مختلف عن الذي طلبته، أو حدث أي خطأ إداري من طرف فريقنا، فإننا نتحمل مسؤولية تصحيح الخطأ عبر الاستبدال.',
				],
				paragraphsEn: [
					'While returns are not generally available, we are committed to making sure products reach you in excellent condition. We are therefore pleased to offer an exchange in the following cases:',
					'A clear manufacturing defect: if you discover any manufacturing defect in the product you received, we are fully prepared to replace it with an identical new one.',
					'An error in the order on our side: if we ship a product different from the one you ordered, or any administrative error is made by our team, we take responsibility for putting it right through an exchange.',
				],
			},
			{
				heading: 'الإطار الزمني لتقديم طلب الاستبدال',
				headingEn: 'Time frame for requesting an exchange',
				paragraphs: [
					'يجب تقديم طلب الاستبدال خلال يومين (48 ساعة) من تاريخ استلامك للطلب. هذا الإطار الزمني يضمن سرعة معالجة المشكلة والحفاظ على جودة المنتجات.',
				],
				paragraphsEn: [
					'An exchange request must be submitted within two days (48 hours) of the date you receive your order. This time frame ensures the issue is handled quickly and that product quality is preserved.',
				],
			},
			{
				heading: 'تغطية تكاليف الشحن',
				headingEn: 'Covering shipping costs',
				paragraphs: [
					'في الحالات المذكورة أعلاه (عيب مصنعي أو خطأ من طرفنا)، فإننا نتحمل كامل تكاليف رسوم الشحن والتوصيل ذهاباً وإياباً. هدفنا هو إزالة أي عبء مالي عنك عند حدوث خطأ لا يعود سببه إليك.',
				],
				paragraphsEn: [
					'In the cases described above (a manufacturing defect or an error on our side), we cover the full cost of shipping and delivery both ways. Our aim is to remove any financial burden from you when an error that is not your fault occurs.',
				],
			},
			{
				heading: 'كيفية تقديم طلب الاستبدال؟',
				headingEn: 'How do I request an exchange?',
				paragraphs: [
					'لتقديم طلب استبدال، يرجى التواصل مع فريق خدمة العملاء لدينا عبر واتساب المتجر أو البريد الإلكتروني خلال الإطار الزمني المحدد، مع تزويدنا برقم الطلب ووصف تفصيلي للمشكلة وصور توضيحية إن أمكن.',
				],
				paragraphsEn: [
					'To request an exchange, please contact our customer service team on the store’s WhatsApp or by email within the stated time frame, giving us your order number, a detailed description of the problem and, where possible, photos illustrating it.',
				],
			},
		],
	},
	{
		slug: 'الأسئلة-الشائعة',
		title: 'الأسئلة الشائعة',
		titleEn: 'FAQ',
		intro: 'كل ما تحتاجين معرفته قبل إتمام طلبك من مخاوير العين.',
		introEn: 'Everything you need to know before placing your order with Makhaweer Al Ain.',
		blocks: [
			{
				items: [
					{
						question: 'هل تقبلون الاسترجاع أو التبديل؟',
						questionEn: 'Do you accept returns or exchanges?',
						answer: 'لا، نأسف لا نقبل الاسترجاع أو التبديل. نحرص على تقديم وصف دقيق لكل قطعة لضمان رضاكم.',
						answerEn:
							'No, we are sorry — we do not accept returns or exchanges. We make sure every piece is described accurately so that you know exactly what to expect.',
					},
					{
						question: 'هل توفرون خدمة التفصيل؟',
						questionEn: 'Do you offer tailoring?',
						answer: 'لا، لا نوفر خدمة التفصيل. القطع عبارة عن أقمشة فقط، غير مفصّلة.',
						answerEn: 'No, we do not offer tailoring. Our pieces are fabrics only and are not tailored.',
					},
					{
						question: 'ما هي مناطق التوصيل؟',
						questionEn: 'Which areas do you deliver to?',
						answer: 'نوصل لجميع مناطق مملكة البحرين ودول مجلس التعاون الخليجي.',
						answerEn: 'We deliver to all areas of the Kingdom of Bahrain and to the Gulf Cooperation Council countries.',
					},
					{
						question: 'كيف يمكنني تقديم طلب؟',
						questionEn: 'How can I place an order?',
						answer:
							'يمكنك الطلب مباشرة من الموقع بإضافة المخور إلى السلة وإتمام الدفع، أو عبر الواتساب وإرسال رسالة إلى الرقم الموجود في حساباتنا. سنقوم بتأكيد الطلب وتقديم التفاصيل.',
						answerEn:
							'You can order directly on the website by adding the piece to your cart and completing checkout, or on WhatsApp by sending a message to the number listed in our accounts. We will confirm the order and share the details with you.',
					},
				],
			},
		],
	},
];

export const getPolicy = (slug: string): Policy | undefined => policies.find(policy => policy.slug === slug);

/**
 * Picks the policy content for the visitor's language. Arabic is the source language,
 * so anything without an English counterpart falls back to the Arabic text.
 */
export const localizePolicy = (policy: Policy, lang: Lang): LocalizedPolicy => {
	if (lang !== 'en') {
		return {
			slug: policy.slug,
			title: policy.title,
			intro: policy.intro,
			blocks: policy.blocks,
		};
	}

	return {
		slug: policy.slug,
		title: policy.titleEn ?? policy.title,
		intro: policy.introEn ?? policy.intro,
		blocks: policy.blocks.map(block => ({
			heading: block.headingEn ?? block.heading,
			paragraphs: block.paragraphsEn ?? block.paragraphs,
			items: block.items?.map(item => ({
				question: item.questionEn ?? item.question,
				answer: item.answerEn ?? item.answer,
			})),
		})),
	};
};
