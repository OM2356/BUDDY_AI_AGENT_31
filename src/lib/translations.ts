import type { SupportedLanguage, TextSize } from '../../shared/types';

/** English source text -> [Hindi, Marathi, Hinglish]. The type forces every entry to be complete. */
const STRINGS = {
  "Forgot your password?": [
    "पासवर्ड भूल गए?",
    "पासवर्ड विसरलात?",
    "Password bhool gaye?",
  ],
  "Type your email address above first.": [
    "पहले ऊपर अपना ईमेल लिखें।",
    "आधी वर तुमचा ईमेल लिहा.",
    "Pehle upar apna email likhein.",
  ],
  "If this email has an account, a reset link is on its way. Please check your inbox and spam folder.": [
    "अगर इस ईमेल से खाता है, तो पासवर्ड बदलने का लिंक भेजा जा रहा है। इनबॉक्स और स्पैम फ़ोल्डर देखें।",
    "या ईमेलचे खाते असेल, तर पासवर्ड बदलण्याची लिंक पाठवली जात आहे. इनबॉक्स आणि स्पॅम फोल्डर तपासा.",
    "Agar is email se account hai, to reset link bheja ja raha hai. Inbox aur spam folder check karein.",
  ],
  "Enter a valid email address.": [
    "सही ईमेल पता लिखें।",
    "योग्य ईमेल पत्ता लिहा.",
    "Sahi email address likhein.",
  ],
  "This site cannot send email yet. Please ask the site owner for help.": [
    "यह वेबसाइट अभी ईमेल नहीं भेज सकती। कृपया वेबसाइट के मालिक से मदद लें।",
    "हे संकेतस्थळ अजून ईमेल पाठवू शकत नाही. कृपया मालकाची मदत घ्या.",
    "Yeh site abhi email nahi bhej sakti. Kripya site owner se madad lein.",
  ],
  "Choose a new password": [
    "नया पासवर्ड चुनें",
    "नवीन पासवर्ड निवडा",
    "Naya password chunein",
  ],
  "Your password has been changed. Please sign in with the new one.": [
    "आपका पासवर्ड बदल गया है। नए पासवर्ड से लॉग इन करें।",
    "तुमचा पासवर्ड बदलला आहे. नवीन पासवर्डने साइन इन करा.",
    "Aapka password badal gaya hai. Naye password se sign in karein.",
  ],
  "Go to sign in": [
    "लॉग इन पर जाएं",
    "साइन इनकडे जा",
    "Sign in par jayein",
  ],
  "This link has expired or was already used. Please ask for a new one.": [
    "यह लिंक पुराना हो गया है या इस्तेमाल हो चुका है। कृपया नया लिंक मांगें।",
    "ही लिंक कालबाह्य झाली आहे किंवा वापरली गेली आहे. कृपया नवीन मागवा.",
    "Yeh link expire ho gaya hai ya use ho chuka hai. Kripya naya maangein.",
  ],
  "The new password must be at least 8 characters.": [
    "नया पासवर्ड कम से कम 8 अक्षर का होना चाहिए।",
    "नवीन पासवर्ड किमान 8 अक्षरांचा असावा.",
    "Naya password kam se kam 8 akshar ka hona chahiye.",
  ],
  "Comfort and language controls": [
    "भाषा और डिस्प्ले सेटिंग",
    "भाषा आणि डिस्प्ले सेटिंग",
    "Bhasha aur display settings",
  ],
  "Language selection": [
    "भाषा चुनें",
    "भाषा निवडा",
    "Bhasha chunein",
  ],
  "Core capabilities": [
    "मुख्य सुविधाएं",
    "मुख्य सुविधा",
    "Mukhya suvidhayein",
  ],
  "Primary navigation": [
    "मुख्य मेनू",
    "मुख्य मेनू",
    "Main menu",
  ],
  "Mobile quick navigation": [
    "मोबाइल मेनू",
    "मोबाइल मेनू",
    "Mobile menu",
  ],
  "All tools": [
    "सभी टूल",
    "सर्व साधने",
    "Sabhi tools",
  ],
  "Small": [
    "छोटा",
    "लहान",
    "Chhota",
  ],
  "Medium": [
    "मध्यम",
    "मध्यम",
    "Medium",
  ],
  "Large": [
    "बड़ा",
    "मोठा",
    "Bada",
  ],
  "Extra large": [
    "बहुत बड़ा",
    "खूप मोठा",
    "Bahut bada",
  ],
  "Home": [
    "होम",
    "मुख्यपृष्ठ",
    "Home",
  ],
  "Ask": [
    "पूछें",
    "विचारा",
    "Poochein",
  ],
  "Scam": [
    "स्कैम",
    "फसवणूक",
    "Scam",
  ],
  "Alerts": [
    "रिमाइंडर",
    "स्मरणपत्रे",
    "Reminders",
  ],
  "More": [
    "और",
    "अधिक",
    "Aur",
  ],
  "Skip to main content": [
    "मुख्य सामग्री पर जाएं",
    "मुख्य मजकुराकडे जा",
    "Main content par jayein",
  ],
  "Connection Issue": [
    "कनेक्शन में समस्या",
    "कनेक्शनमध्ये अडचण",
    "Connection mein samasya",
  ],
  "I am signing up as": [
    "मैं इस रूप में खाता बना रहा/रही हूं",
    "मी या भूमिकेत खाते तयार करत आहे",
    "Main is roop mein account bana raha/rahi hoon",
  ],
  "Senior / Elder": [
    "वरिष्ठ नागरिक",
    "ज्येष्ठ नागरिक",
    "Senior / Bade-buzurg",
  ],
  "Family Caregiver": [
    "परिवार का देखभालकर्ता",
    "कुटुंबातील काळजीवाहक",
    "Family Caregiver",
  ],
  "Your Full Name": [
    "आपका पूरा नाम",
    "तुमचे पूर्ण नाव",
    "Aapka Poora Naam",
  ],
  "Email Address": [
    "ईमेल पता",
    "ईमेल पत्ता",
    "Email Address",
  ],
  "Password": [
    "पासवर्ड",
    "पासवर्ड",
    "Password",
  ],
  "Password (at least 8 characters)": [
    "पासवर्ड (कम से कम 8 अक्षर)",
    "पासवर्ड (किमान 8 अक्षरे)",
    "Password (kam se kam 8 akshar)",
  ],
  "Enter your password": [
    "अपना पासवर्ड लिखें",
    "तुमचा पासवर्ड लिहा",
    "Apna password likhein",
  ],
  "Buddy never asks for OTPs, banking PINs, or remote screen-sharing permissions.": [
    "बडी कभी भी OTP, बैंक पिन या स्क्रीन शेयर करने की अनुमति नहीं मांगता।",
    "बडी कधीही OTP, बँक पिन किंवा स्क्रीन शेअर करण्याची परवानगी मागत नाही.",
    "Buddy kabhi OTP, bank PIN ya screen-sharing ki permission nahi maangta.",
  ],
  "Contrast": [
    "कंट्रास्ट",
    "कॉन्ट्रास्ट",
    "Contrast",
  ],
  "Light": [
    "लाइट",
    "लाइट",
    "Light",
  ],
  "Dark": [
    "डार्क",
    "डार्क",
    "Dark",
  ],
  "Unable to sign in right now. Please try again.": [
    "अभी लॉग इन नहीं हो सका। कृपया फिर से कोशिश करें।",
    "आत्ता साइन इन करता आले नाही. कृपया पुन्हा प्रयत्न करा.",
    "Abhi sign in nahi ho saka. Kripya phir se try karein.",
  ],
  "Older couple smiling while reading an accessible tablet together at home": [
    "घर पर साथ में टैबलेट देखते हुए मुस्कुराता बुज़ुर्ग दंपति",
    "घरी एकत्र टॅबलेट पाहताना हसणारे ज्येष्ठ दांपत्य",
    "Ghar par saath mein tablet dekhte hue muskurata buzurg couple",
  ],
  "Trusted daily companion & scam protection": [
    "भरोसेमंद दैनिक साथी और धोखाधड़ी से सुरक्षा",
    "विश्वासू दैनंदिन सोबती आणि फसवणुकीपासून संरक्षण",
    "Bharosemand daily saathi aur scam se suraksha",
  ],
  "Senior account": [
    "वरिष्ठ नागरिक खाता",
    "ज्येष्ठ नागरिक खाते",
    "Senior account",
  ],
  "Caregiver account": [
    "देखभालकर्ता खाता",
    "काळजीवाहक खाते",
    "Caregiver account",
  ],
  "Admin account": [
    "एडमिन खाता",
    "अ‍ॅडमिन खाते",
    "Admin account",
  ],
  "Today's Check-In": [
    "आज का चेक-इन",
    "आजचे चेक-इन",
    "Aaj ka Check-In",
  ],
  "Saved": [
    "सेव हो गया",
    "जतन झाले",
    "Save ho gaya",
  ],
  "Not logged yet": [
    "अभी दर्ज नहीं किया",
    "अजून नोंद केलेली नाही",
    "Abhi log nahi kiya",
  ],
  "Open Reminders": [
    "बाकी रिमाइंडर",
    "बाकी स्मरणपत्रे",
    "Baaki Reminders",
  ],
  "Caregiver Portal": [
    "देखभालकर्ता पोर्टल",
    "काळजीवाहक पोर्टल",
    "Caregiver Portal",
  ],
  "Link with a senior invite code, view filtered summaries, and resolve alerts.": [
    "इनवाइट कोड से जुड़ें, साझा की गई जानकारी देखें और अलर्ट संभालें।",
    "निमंत्रण कोडने जोडा, शेअर केलेली माहिती पहा आणि सूचना हाताळा.",
    "Invite code se judein, share ki gayi jaankari dekhein aur alerts sambhalein.",
  ],
  "Safe digital habits every day": [
    "हर दिन सुरक्षित डिजिटल आदतें",
    "दररोज सुरक्षित डिजिटल सवयी",
    "Har din safe digital aadatein",
  ],
  "Peaceful desk with smartphone showing a safety shield checkmark": [
    "मेज़ पर रखा फोन जिस पर सुरक्षा का निशान है",
    "टेबलावरील फोन ज्यावर सुरक्षेचे चिन्ह आहे",
    "Table par rakha phone jis par safety shield hai",
  ],
  "Administration & Messaging Review": [
    "एडमिन और मैसेजिंग समीक्षा",
    "अ‍ॅडमिन आणि मेसेजिंग तपासणी",
    "Admin aur Messaging Review",
  ],
  "Verify admin passcode, manage user roles, review feedback, or confirm HELLO channel codes.": [
    "एडमिन पासकोड सत्यापित करें, भूमिकाएं संभालें, फीडबैक देखें या HELLO कोड की पुष्टि करें।",
    "अ‍ॅडमिन पासकोड पडताळा, भूमिका सांभाळा, अभिप्राय पहा किंवा HELLO कोडची खात्री करा.",
    "Admin passcode verify karein, roles manage karein, feedback dekhein ya HELLO code confirm karein.",
  ],
  "Open Admin Portal": [
    "एडमिन पोर्टल खोलें",
    "अ‍ॅडमिन पोर्टल उघडा",
    "Admin Portal Kholein",
  ],
  "Ask any everyday question in your preferred language.": [
    "अपनी भाषा में रोज़मर्रा का कोई भी सवाल पूछें।",
    "तुमच्या भाषेत दैनंदिन कोणताही प्रश्न विचारा.",
    "Apni bhasha mein koi bhi rozmarra ka sawaal poochein.",
  ],
  "New Conversation": [
    "नई बातचीत",
    "नवीन संवाद",
    "Nayi Baatcheet",
  ],
  "No past chats yet. Pick a starter question or type below.": [
    "अभी कोई पुरानी बातचीत नहीं है। कोई सवाल चुनें या नीचे लिखें।",
    "अजून जुने संवाद नाहीत. एखादा प्रश्न निवडा किंवा खाली लिहा.",
    "Abhi koi purani chat nahi hai. Koi sawaal chunein ya neeche likhein.",
  ],
  "Microphone ready": [
    "माइक तैयार है",
    "माइक तयार आहे",
    "Mic taiyaar hai",
  ],
  "Voice typing is not available in this browser": [
    "इस ब्राउज़र में बोलकर लिखना उपलब्ध नहीं है",
    "या ब्राउझरमध्ये बोलून लिहिणे उपलब्ध नाही",
    "Is browser mein bolkar likhna available nahi hai",
  ],
  "Read-aloud ready": [
    "सुनाने की सुविधा तैयार है",
    "वाचून दाखवणे तयार आहे",
    "Sunane ki suvidha taiyaar hai",
  ],
  "Read-aloud is not available": [
    "सुनाने की सुविधा उपलब्ध नहीं है",
    "वाचून दाखवणे उपलब्ध नाही",
    "Sunane ki suvidha available nahi hai",
  ],
  "Try asking Buddy one of these everyday questions:": [
    "बडी से इनमें से कोई सवाल पूछकर देखें:",
    "बडीला यापैकी एखादा प्रश्न विचारून पहा:",
    "Buddy se inme se koi sawaal poochkar dekhein:",
  ],
  "You": [
    "आप",
    "तुम्ही",
    "Aap",
  ],
  "Buddy": [
    "बडी",
    "बडी",
    "Buddy",
  ],
  "Stop": [
    "रोकें",
    "थांबवा",
    "Rokein",
  ],
  "Listen": [
    "सुनें",
    "ऐका",
    "Sunein",
  ],
  "Stop reading aloud": [
    "सुनाना रोकें",
    "वाचन थांबवा",
    "Sunana rokein",
  ],
  "Read message aloud": [
    "संदेश सुनाएं",
    "संदेश वाचून दाखवा",
    "Message sunayein",
  ],
  "Buddy chat is not switched on yet": [
    "बडी चैट अभी चालू नहीं है",
    "बडी चॅट अजून सुरू नाही",
    "Buddy chat abhi chalu nahi hai",
  ],
  "The site owner needs to add an AI key. Scam Shield and all other tools still work.": [
    "वेबसाइट के मालिक को AI कुंजी जोड़नी होगी। स्कैम जांच और बाकी सभी टूल काम कर रहे हैं।",
    "संकेतस्थळाच्या मालकाला AI की जोडावी लागेल. फसवणूक तपासणी आणि इतर सर्व साधने सुरू आहेत.",
    "Site owner ko AI key add karni hogi. Scam Shield aur baaki sabhi tools kaam kar rahe hain.",
  ],
  "Buddy could not answer": [
    "बडी जवाब नहीं दे सका",
    "बडीला उत्तर देता आले नाही",
    "Buddy jawaab nahi de saka",
  ],
  "Could not reach Buddy AI right now.": [
    "अभी बडी AI से संपर्क नहीं हो सका।",
    "आत्ता बडी AI शी संपर्क झाला नाही.",
    "Abhi Buddy AI se sampark nahi ho saka.",
  ],
  "Unable to load conversations.": [
    "बातचीत लोड नहीं हो सकी।",
    "संवाद लोड झाले नाहीत.",
    "Chats load nahi ho saki.",
  ],
  "Ask Buddy a question": [
    "बडी से सवाल पूछें",
    "बडीला प्रश्न विचारा",
    "Buddy se sawaal poochein",
  ],
  "Type your question here...": [
    "अपना सवाल यहां लिखें...",
    "तुमचा प्रश्न येथे लिहा...",
    "Apna sawaal yahan likhein...",
  ],
  "Stop voice input": [
    "बोलना बंद करें",
    "बोलणे थांबवा",
    "Bolna band karein",
  ],
  "Start voice input": [
    "बोलकर लिखें",
    "बोलून लिहा",
    "Bolkar likhein",
  ],
  "Sending...": [
    "भेजा जा रहा है...",
    "पाठवत आहे...",
    "Bhej rahe hain...",
  ],
  "Send": [
    "भेजें",
    "पाठवा",
    "Bhejein",
  ],
  "Unable to check message right now.": [
    "अभी संदेश की जांच नहीं हो सकी।",
    "आत्ता संदेश तपासता आला नाही.",
    "Abhi message check nahi ho saka.",
  ],
  "RED: High scam risk": [
    "लाल: धोखाधड़ी का बड़ा खतरा",
    "लाल: फसवणुकीचा मोठा धोका",
    "RED: Scam ka bada khatra",
  ],
  "YELLOW: Be careful": [
    "पीला: सावधान रहें",
    "पिवळा: सावध राहा",
    "YELLOW: Savdhaan rahein",
  ],
  "GREEN: Low risk": [
    "हरा: कम खतरा",
    "हिरवा: कमी धोका",
    "GREEN: Kam khatra",
  ],
  "Paste any suspicious SMS, WhatsApp message, link, or phone call summary before clicking or paying.": [
    "क्लिक या भुगतान करने से पहले कोई भी संदिग्ध SMS, व्हाट्सएप संदेश, लिंक या कॉल की जानकारी यहां पेस्ट करें।",
    "क्लिक किंवा पैसे देण्यापूर्वी संशयास्पद SMS, व्हॉट्सअ‍ॅप संदेश, लिंक किंवा कॉलची माहिती येथे पेस्ट करा.",
    "Click ya payment karne se pehle koi bhi suspicious SMS, WhatsApp message, link ya call ki jaankari yahan paste karein.",
  ],
  "Where did this come from?": [
    "यह कहां से आया?",
    "हे कुठून आले?",
    "Yeh kahan se aaya?",
  ],
  "WhatsApp": [
    "व्हाट्सएप",
    "व्हॉट्सअ‍ॅप",
    "WhatsApp",
  ],
  "SMS / Text": [
    "SMS",
    "SMS",
    "SMS",
  ],
  "SMS": [
    "SMS",
    "SMS",
    "SMS",
  ],
  "Phone Call": [
    "फोन कॉल",
    "फोन कॉल",
    "Phone Call",
  ],
  "Email": [
    "ईमेल",
    "ईमेल",
    "Email",
  ],
  "Message or Call Description": [
    "संदेश या कॉल का विवरण",
    "संदेश किंवा कॉलचे वर्णन",
    "Message ya Call ki Jaankari",
  ],
  "Example: Urgent! Your bank KYC is expired. Click bit.ly/kyc-now and share your OTP within 2 hours.": [
    "उदाहरण: तुरंत! आपकी बैंक KYC समाप्त हो गई है। bit.ly/kyc-now पर क्लिक करें और 2 घंटे में OTP बताएं।",
    "उदाहरण: तातडीचे! तुमची बँक KYC संपली आहे. bit.ly/kyc-now वर क्लिक करा आणि 2 तासांत OTP सांगा.",
    "Udaharan: Urgent! Aapki bank KYC expire ho gayi hai. bit.ly/kyc-now par click karein aur 2 ghante mein OTP batayein.",
  ],
  "Checking...": [
    "जांच हो रही है...",
    "तपासत आहे...",
    "Check ho raha hai...",
  ],
  "Check Safety Now": [
    "अभी जांचें",
    "आता तपासा",
    "Abhi Check Karein",
  ],
  "Try an Example": [
    "उदाहरण देखें",
    "उदाहरण पहा",
    "Example Dekhein",
  ],
  "Checked by AI": [
    "AI द्वारा जांचा गया",
    "AI ने तपासले",
    "AI ne check kiya",
  ],
  "Checked by safety rules": [
    "सुरक्षा नियमों से जांचा गया",
    "सुरक्षा नियमांनी तपासले",
    "Safety rules se check kiya",
  ],
  "What we noticed": [
    "हमने क्या पाया",
    "आम्हाला काय आढळले",
    "Humne kya paya",
  ],
  "Recommended next steps": [
    "अब क्या करें",
    "आता काय करावे",
    "Ab kya karein",
  ],
  "Recent Scam Checks": [
    "हाल की जांच",
    "अलीकडील तपासण्या",
    "Haal ki Scam Checks",
  ],
  "No scam checks recorded yet.": [
    "अभी तक कोई जांच नहीं हुई।",
    "अजून कोणतीही तपासणी नाही.",
    "Abhi tak koi scam check nahi hua.",
  ],
  "Today’s check-in saved!": [
    "आज का चेक-इन सेव हो गया!",
    "आजचे चेक-इन जतन झाले!",
    "Aaj ka check-in save ho gaya!",
  ],
  "Updated today’s check-in.": [
    "आज का चेक-इन अपडेट हो गया।",
    "आजचे चेक-इन अपडेट झाले.",
    "Aaj ka check-in update ho gaya.",
  ],
  "Unable to save check-in.": [
    "चेक-इन सेव नहीं हो सका।",
    "चेक-इन जतन झाले नाही.",
    "Check-in save nahi ho saka.",
  ],
  "Share how you feel today. You can update today's entry at any time.": [
    "बताएं कि आज आप कैसा महसूस कर रहे हैं। आज की जानकारी कभी भी बदल सकते हैं।",
    "आज तुम्हाला कसे वाटते ते सांगा. आजची नोंद कधीही बदलता येते.",
    "Batayein aaj aap kaisa mehsoos kar rahe hain. Aaj ki entry kabhi bhi badal sakte hain.",
  ],
  "Overall Mood": [
    "मूड",
    "मनःस्थिती",
    "Mood",
  ],
  "Energy Level": [
    "ऊर्जा",
    "ऊर्जा",
    "Energy",
  ],
  "Discomfort / Pain": [
    "तकलीफ / दर्द",
    "त्रास / वेदना",
    "Takleef / Dard",
  ],
  "Low": [
    "कम",
    "कमी",
    "Kam",
  ],
  "Great": [
    "बहुत अच्छा",
    "खूप छान",
    "Bahut achha",
  ],
  "Tired": [
    "थकान",
    "थकवा",
    "Thakaan",
  ],
  "Energetic": [
    "चुस्त",
    "उत्साही",
    "Chust",
  ],
  "None": [
    "बिल्कुल नहीं",
    "अजिबात नाही",
    "Bilkul nahi",
  ],
  "High": [
    "ज़्यादा",
    "जास्त",
    "Zyada",
  ],
  "Drinking enough water today": [
    "आज पर्याप्त पानी पी रहे हैं",
    "आज पुरेसे पाणी पीत आहे",
    "Aaj kaafi paani pi rahe hain",
  ],
  "Scheduled medicines taken": [
    "समय की दवाइयां ले लीं",
    "वेळेची औषधे घेतली",
    "Samay ki dawaiyan le li",
  ],
  "Optional Note": [
    "नोट (वैकल्पिक)",
    "टीप (ऐच्छिक)",
    "Note (optional)",
  ],
  "Morning walk felt nice, slept well...": [
    "सुबह की सैर अच्छी रही, नींद अच्छी आई...",
    "सकाळचा फेरफटका छान झाला, झोप चांगली लागली...",
    "Subah ki walk achhi rahi, neend achhi aayi...",
  ],
  "Saving...": [
    "सेव हो रहा है...",
    "जतन होत आहे...",
    "Save ho raha hai...",
  ],
  "Save Today’s Check-In": [
    "आज का चेक-इन सेव करें",
    "आजचे चेक-इन जतन करा",
    "Aaj ka Check-In Save Karein",
  ],
  "Check-In History": [
    "पिछले चेक-इन",
    "मागील चेक-इन",
    "Pichhle Check-In",
  ],
  "No check-ins yet. Save your first entry above.": [
    "अभी कोई चेक-इन नहीं है। ऊपर अपना पहला चेक-इन सेव करें।",
    "अजून चेक-इन नाही. वर तुमची पहिली नोंद जतन करा.",
    "Abhi koi check-in nahi hai. Upar apna pehla check-in save karein.",
  ],
  "Mood": [
    "मूड",
    "मनःस्थिती",
    "Mood",
  ],
  "Energy": [
    "ऊर्जा",
    "ऊर्जा",
    "Energy",
  ],
  "Pain": [
    "दर्द",
    "वेदना",
    "Dard",
  ],
  "Medicines": [
    "दवाइयां",
    "औषधे",
    "Dawaiyan",
  ],
  "Yes": [
    "हां",
    "हो",
    "Haan",
  ],
  "No": [
    "नहीं",
    "नाही",
    "Nahi",
  ],
  "Unable to load lessons.": [
    "पाठ लोड नहीं हो सके।",
    "धडे लोड झाले नाहीत.",
    "Lessons load nahi ho sake.",
  ],
  "Could not save lesson progress.": [
    "पाठ की प्रगति सेव नहीं हो सकी।",
    "धड्याची प्रगती जतन झाली नाही.",
    "Lesson ki progress save nahi ho saki.",
  ],
  "Short practical lessons in your selected language. Your progress is saved automatically.": [
    "आपकी भाषा में छोटे और उपयोगी पाठ। आपकी प्रगति अपने आप सेव होती है।",
    "तुमच्या भाषेतील छोटे, उपयोगी धडे. तुमची प्रगती आपोआप जतन होते.",
    "Aapki bhasha mein chhote, kaam ke lessons. Aapki progress apne aap save hoti hai.",
  ],
  "No lessons available.": [
    "कोई पाठ उपलब्ध नहीं है।",
    "कोणतेही धडे उपलब्ध नाहीत.",
    "Koi lesson available nahi hai.",
  ],
  "Banking Safety": [
    "बैंकिंग सुरक्षा",
    "बँकिंग सुरक्षा",
    "Banking Safety",
  ],
  "Device Safety": [
    "फोन और डिवाइस सुरक्षा",
    "फोन व उपकरण सुरक्षा",
    "Device Safety",
  ],
  "Family Safety": [
    "पारिवारिक सुरक्षा",
    "कौटुंबिक सुरक्षा",
    "Family Safety",
  ],
  "Messaging & UPI": [
    "मैसेज और UPI",
    "मेसेज आणि UPI",
    "Messaging aur UPI",
  ],
  "min": [
    "मिनट",
    "मिनिटे",
    "minute",
  ],
  "steps": [
    "कदम",
    "टप्पे",
    "steps",
  ],
  "Completed": [
    "पूरा हुआ",
    "पूर्ण झाले",
    "Poora hua",
  ],
  "In Progress": [
    "जारी है",
    "सुरू आहे",
    "Jaari hai",
  ],
  "Unable to load reminders.": [
    "रिमाइंडर लोड नहीं हो सके।",
    "स्मरणपत्रे लोड झाली नाहीत.",
    "Reminders load nahi ho sake.",
  ],
  "Unable to create reminder.": [
    "रिमाइंडर नहीं बन सका।",
    "स्मरणपत्र तयार झाले नाही.",
    "Reminder nahi ban saka.",
  ],
  "Reminder action failed.": [
    "यह काम नहीं हो सका। फिर से कोशिश करें।",
    "हे करता आले नाही. पुन्हा प्रयत्न करा.",
    "Yeh nahi ho saka. Phir se try karein.",
  ],
  "Schedule medicines, appointments, and water breaks. Buddy alerts you at the chosen time.": [
    "दवाई, डॉक्टर और पानी के रिमाइंडर लगाएं। बडी चुने हुए समय पर याद दिलाएगा।",
    "औषधे, डॉक्टर भेट आणि पाण्यासाठी स्मरणपत्रे लावा. बडी निवडलेल्या वेळी आठवण करेल.",
    "Dawai, doctor aur paani ke reminders lagayein. Buddy chune hue samay par yaad dilayega.",
  ],
  "Reminder Title": [
    "रिमाइंडर का नाम",
    "स्मरणपत्राचे नाव",
    "Reminder ka Naam",
  ],
  "e.g. Evening Blood Pressure Tablet": [
    "जैसे: शाम की ब्लड प्रेशर की गोली",
    "उदा. संध्याकाळची रक्तदाबाची गोळी",
    "jaise: Shaam ki BP ki goli",
  ],
  "Category": [
    "प्रकार",
    "प्रकार",
    "Category",
  ],
  "Medication": [
    "दवाई",
    "औषध",
    "Dawai",
  ],
  "Appointment": [
    "डॉक्टर से मिलना",
    "डॉक्टर भेट",
    "Appointment",
  ],
  "Hydration": [
    "पानी",
    "पाणी",
    "Paani",
  ],
  "Family Call": [
    "परिवार को कॉल",
    "कुटुंबाला कॉल",
    "Family Call",
  ],
  "Time": [
    "समय",
    "वेळ",
    "Samay",
  ],
  "Repeat": [
    "दोहराएं",
    "पुनरावृत्ती",
    "Repeat",
  ],
  "Once": [
    "एक बार",
    "एकदा",
    "Ek baar",
  ],
  "Daily": [
    "हर दिन",
    "दररोज",
    "Har din",
  ],
  "Weekly": [
    "हर हफ्ते",
    "दर आठवड्याला",
    "Har hafte",
  ],
  "Scheduling...": [
    "लगाया जा रहा है...",
    "लावत आहे...",
    "Lagaya ja raha hai...",
  ],
  "Add Reminder": [
    "रिमाइंडर जोड़ें",
    "स्मरणपत्र जोडा",
    "Reminder Jodein",
  ],
  "Your Reminders": [
    "आपके रिमाइंडर",
    "तुमची स्मरणपत्रे",
    "Aapke Reminders",
  ],
  "No reminders scheduled yet. Add a medicine or appointment reminder above.": [
    "अभी कोई रिमाइंडर नहीं है। ऊपर दवाई या डॉक्टर का रिमाइंडर जोड़ें।",
    "अजून स्मरणपत्र नाही. वर औषध किंवा डॉक्टर भेटीचे स्मरणपत्र जोडा.",
    "Abhi koi reminder nahi hai. Upar dawai ya appointment ka reminder jodein.",
  ],
  "Scheduled": [
    "तय है",
    "ठरलेले",
    "Tay hai",
  ],
  "Not delivered": [
    "नहीं पहुंचा",
    "पोहोचले नाही",
    "Nahi pahuncha",
  ],
  "Last done": [
    "पिछली बार किया",
    "शेवटचे केले",
    "Pichhli baar kiya",
  ],
  "Schedule Again": [
    "फिर से लगाएं",
    "पुन्हा लावा",
    "Phir se Lagayein",
  ],
  "Delete reminder": [
    "रिमाइंडर हटाएं",
    "स्मरणपत्र हटवा",
    "Reminder hatayein",
  ],
  "Notifications on this device": [
    "इस फोन/कंप्यूटर पर सूचनाएं",
    "या फोन/संगणकावर सूचना",
    "Is device par notifications",
  ],
  "Get reminders even when Buddy is closed.": [
    "बडी बंद होने पर भी रिमाइंडर पाएं।",
    "बडी बंद असतानाही स्मरणपत्रे मिळवा.",
    "Buddy band hone par bhi reminders paayein.",
  ],
  "Reminders will reach this device even when Buddy is closed.": [
    "बडी बंद होने पर भी इस डिवाइस पर रिमाइंडर आएंगे।",
    "बडी बंद असतानाही या उपकरणावर स्मरणपत्रे येतील.",
    "Buddy band hone par bhi is device par reminders aayenge.",
  ],
  "Notifications are blocked. Allow them for this site in your browser settings.": [
    "सूचनाएं बंद हैं। ब्राउज़र सेटिंग में इस साइट के लिए अनुमति दें।",
    "सूचना बंद आहेत. ब्राउझर सेटिंगमध्ये या साइटला परवानगी द्या.",
    "Notifications blocked hain. Browser settings mein is site ko allow karein.",
  ],
  "This browser cannot show notifications. On iPhone, first add Buddy to your Home Screen.": [
    "यह ब्राउज़र सूचनाएं नहीं दिखा सकता। iPhone पर पहले बडी को होम स्क्रीन पर जोड़ें।",
    "हा ब्राउझर सूचना दाखवू शकत नाही. iPhone वर आधी बडी होम स्क्रीनवर जोडा.",
    "Yeh browser notifications nahi dikha sakta. iPhone par pehle Buddy ko Home Screen par add karein.",
  ],
  "Turn On": [
    "चालू करें",
    "सुरू करा",
    "Chalu Karein",
  ],
  "Turn Off": [
    "बंद करें",
    "बंद करा",
    "Band Karein",
  ],
  "Could not change notifications. Please try again.": [
    "सूचनाएं नहीं बदल सकीं। कृपया फिर से कोशिश करें।",
    "सूचना बदलता आल्या नाहीत. कृपया पुन्हा प्रयत्न करा.",
    "Notifications badal nahi sake. Kripya phir se try karein.",
  ],
  "Unable to load family & messaging settings.": [
    "परिवार और मैसेजिंग सेटिंग लोड नहीं हो सकी।",
    "कुटुंब आणि मेसेजिंग सेटिंग लोड झाली नाही.",
    "Family aur messaging settings load nahi ho saki.",
  ],
  "Cannot view senior summary.": [
    "जानकारी नहीं दिख सकी।",
    "माहिती दाखवता आली नाही.",
    "Jaankari nahi dikh saki.",
  ],
  "Could not create invite code.": [
    "इनवाइट कोड नहीं बन सका।",
    "निमंत्रण कोड तयार झाला नाही.",
    "Invite code nahi ban saka.",
  ],
  "Caregiver link activated!": [
    "आप जुड़ गए हैं!",
    "तुम्ही जोडले गेले आहात!",
    "Aap jud gaye hain!",
  ],
  "Invalid invite code.": [
    "इनवाइट कोड गलत है।",
    "निमंत्रण कोड चुकीचा आहे.",
    "Invite code galat hai.",
  ],
  "Caregiver access revoked immediately.": [
    "देखभालकर्ता की पहुंच तुरंत बंद कर दी गई।",
    "काळजीवाहकाचा प्रवेश लगेच बंद केला.",
    "Caregiver ka access turant band kar diya gaya.",
  ],
  "Permission level updated.": [
    "अनुमति बदल दी गई।",
    "परवानगी बदलली.",
    "Permission badal di gayi.",
  ],
  "Unable to update permission.": [
    "अनुमति नहीं बदल सकी।",
    "परवानगी बदलता आली नाही.",
    "Permission nahi badal saki.",
  ],
  "You must confirm this phone number is owned directly by the senior.": [
    "कृपया पुष्टि करें कि यह नंबर वरिष्ठ नागरिक का अपना है।",
    "हा नंबर ज्येष्ठ नागरिकाचा स्वतःचा आहे याची खात्री करा.",
    "Kripya confirm karein ki yeh number senior ka apna hai.",
  ],
  "Code created. The senior should send it from their own phone:": [
    "कोड बन गया। वरिष्ठ नागरिक इसे अपने फोन से भेजें:",
    "कोड तयार झाला. ज्येष्ठ नागरिकाने तो स्वतःच्या फोनवरून पाठवावा:",
    "Code ban gaya. Senior ise apne phone se bhejein:",
  ],
  "Unable to start messaging onboarding.": [
    "नंबर की पुष्टि शुरू नहीं हो सकी।",
    "नंबर पडताळणी सुरू झाली नाही.",
    "Number verification shuru nahi ho saka.",
  ],
  "Family Permissions & Messaging": [
    "परिवार की अनुमतियां और मैसेजिंग",
    "कुटुंब परवानग्या आणि मेसेजिंग",
    "Family Permissions aur Messaging",
  ],
  "Seniors stay in full control of what caregivers see and how messaging numbers are verified.": [
    "देखभालकर्ता क्या देखें, यह पूरी तरह वरिष्ठ नागरिक तय करते हैं।",
    "काळजीवाहकाला काय दिसावे हे पूर्णपणे ज्येष्ठ नागरिक ठरवतात.",
    "Caregiver kya dekhein, yeh poori tarah senior tay karte hain.",
  ],
  "Permissions": [
    "अनुमतियां",
    "परवानग्या",
    "Permissions",
  ],
  "WhatsApp & SMS": [
    "व्हाट्सएप और SMS",
    "व्हॉट्सअ‍ॅप व SMS",
    "WhatsApp & SMS",
  ],
  "Invite a Family Caregiver": [
    "परिवार के सदस्य को जोड़ें",
    "कुटुंबातील व्यक्तीला जोडा",
    "Family Member ko Jodein",
  ],
  "Choose what this person may see, then share the one-time 24-hour code with them. You can change or revoke access at any time.": [
    "चुनें कि यह व्यक्ति क्या देख सकता है, फिर 24 घंटे वाला कोड उन्हें दें। आप कभी भी पहुंच बदल या बंद कर सकते हैं।",
    "ही व्यक्ती काय पाहू शकते ते निवडा, मग 24 तासांचा कोड त्यांना द्या. तुम्ही कधीही प्रवेश बदलू किंवा बंद करू शकता.",
    "Chunein ki yeh vyakti kya dekh sakta hai, phir 24 ghante wala code unhe dein. Aap kabhi bhi access badal ya band kar sakte hain.",
  ],
  "Access Level": [
    "पहुंच का स्तर",
    "प्रवेश पातळी",
    "Access Level",
  ],
  "Minimal: activity counts only": [
    "न्यूनतम: सिर्फ गिनती",
    "किमान: फक्त संख्या",
    "Minimal: sirf ginti",
  ],
  "Balanced: mood and scam risk levels": [
    "संतुलित: मूड और स्कैम का खतरा",
    "संतुलित: मनःस्थिती आणि फसवणूक धोका",
    "Balanced: mood aur scam ka khatra",
  ],
  "Full: notes, reminders and alerts": [
    "पूर्ण: नोट, रिमाइंडर और अलर्ट",
    "पूर्ण: टिपा, स्मरणपत्रे आणि सूचना",
    "Full: notes, reminders aur alerts",
  ],
  "Generate Invite Code": [
    "इनवाइट कोड बनाएं",
    "निमंत्रण कोड तयार करा",
    "Invite Code Banayein",
  ],
  "Share this code": [
    "यह कोड साझा करें",
    "हा कोड शेअर करा",
    "Yeh code share karein",
  ],
  "Linked Caregivers & Access Levels": [
    "जुड़े हुए लोग और उनकी पहुंच",
    "जोडलेल्या व्यक्ती आणि त्यांचा प्रवेश",
    "Jude hue Caregivers aur unka Access",
  ],
  "Loading...": [
    "लोड हो रहा है...",
    "लोड होत आहे...",
    "Load ho raha hai...",
  ],
  "No caregiver links yet.": [
    "अभी कोई जुड़ा नहीं है।",
    "अजून कोणी जोडलेले नाही.",
    "Abhi koi juda nahi hai.",
  ],
  "Active": [
    "चालू",
    "सुरू",
    "Active",
  ],
  "Revoked": [
    "बंद",
    "बंद",
    "Band",
  ],
  "Permission level": [
    "अनुमति का स्तर",
    "परवानगी पातळी",
    "Permission level",
  ],
  "Minimal": [
    "न्यूनतम",
    "किमान",
    "Minimal",
  ],
  "Balanced": [
    "संतुलित",
    "संतुलित",
    "Balanced",
  ],
  "Full": [
    "पूर्ण",
    "पूर्ण",
    "Full",
  ],
  "Revoke Access": [
    "पहुंच बंद करें",
    "प्रवेश बंद करा",
    "Access Band Karein",
  ],
  "Restore": [
    "फिर से चालू करें",
    "पुन्हा सुरू करा",
    "Phir se Chalu Karein",
  ],
  "Senior Invite Code": [
    "इनवाइट कोड",
    "निमंत्रण कोड",
    "Senior Invite Code",
  ],
  "Link Senior": [
    "जुड़ें",
    "जोडा",
    "Judein",
  ],
  "You are signed in with a Senior account. Use the Permissions tab to share an invite code with your caregiver.": [
    "आप वरिष्ठ नागरिक खाते से लॉग इन हैं। कोड साझा करने के लिए अनुमतियां टैब खोलें।",
    "तुम्ही ज्येष्ठ नागरिक खात्याने साइन इन आहात. कोड शेअर करण्यासाठी परवानग्या टॅब उघडा.",
    "Aap Senior account se sign in hain. Code share karne ke liye Permissions tab kholein.",
  ],
  "Check-ins": [
    "चेक-इन",
    "चेक-इन",
    "Check-ins",
  ],
  "High-Risk Scams": [
    "बड़े खतरे वाले स्कैम",
    "मोठ्या धोक्याच्या फसवणुकी",
    "High-Risk Scams",
  ],
  "Minimal permission is active: only summary activity counts are shared.": [
    "न्यूनतम अनुमति: सिर्फ गिनती साझा की जाती है।",
    "किमान परवानगी: फक्त संख्या शेअर होते.",
    "Minimal permission: sirf ginti share hoti hai.",
  ],
  "Latest Wellness Check-In": [
    "ताज़ा चेक-इन",
    "नवीनतम चेक-इन",
    "Taaza Check-In",
  ],
  "Date": [
    "तारीख",
    "तारीख",
    "Tareekh",
  ],
  "Note": [
    "नोट",
    "टीप",
    "Note",
  ],
  "No recent check-ins.": [
    "हाल में कोई चेक-इन नहीं।",
    "अलीकडे चेक-इन नाही.",
    "Haal mein koi check-in nahi.",
  ],
  "Safety Alerts": [
    "सुरक्षा अलर्ट",
    "सुरक्षा सूचना",
    "Safety Alerts",
  ],
  "Resolve": [
    "हल हो गया",
    "निकाली काढा",
    "Resolve",
  ],
  "No open safety alerts.": [
    "कोई सुरक्षा अलर्ट नहीं।",
    "सुरक्षा सूचना नाहीत.",
    "Koi safety alert nahi.",
  ],
  "Reminders": [
    "रिमाइंडर",
    "स्मरणपत्रे",
    "Reminders",
  ],
  "No reminders set.": [
    "कोई रिमाइंडर नहीं।",
    "स्मरणपत्रे नाहीत.",
    "Koi reminder nahi.",
  ],
  "Due": [
    "समय",
    "वेळ",
    "Samay",
  ],
  "Verify Your Phone Number": [
    "अपना फोन नंबर सत्यापित करें",
    "तुमचा फोन नंबर पडताळा",
    "Apna Phone Number Verify Karein",
  ],
  "The code must be sent from the senior's own phone, to prevent impersonation. Buddy does not send WhatsApp or SMS messages yet.": [
    "धोखे से बचने के लिए कोड वरिष्ठ नागरिक के अपने फोन से ही भेजना होगा। बडी अभी व्हाट्सएप या SMS नहीं भेजता।",
    "फसवणूक टाळण्यासाठी कोड ज्येष्ठ नागरिकाच्या स्वतःच्या फोनवरूनच पाठवावा. बडी अजून व्हॉट्सअ‍ॅप किंवा SMS पाठवत नाही.",
    "Dhokhe se bachne ke liye code senior ke apne phone se hi bhejna hoga. Buddy abhi WhatsApp ya SMS nahi bhejta.",
  ],
  "Official Buddy number": [
    "बडी का आधिकारिक नंबर",
    "बडीचा अधिकृत नंबर",
    "Buddy ka official number",
  ],
  "Channel": [
    "माध्यम",
    "माध्यम",
    "Channel",
  ],
  "Senior's Phone Number (with country code)": [
    "फोन नंबर (देश कोड के साथ)",
    "फोन नंबर (देश कोडसह)",
    "Phone Number (country code ke saath)",
  ],
  "I confirm this phone belongs to the senior, who will send the HELLO code from it.": [
    "मैं पुष्टि करता/करती हूं कि यह फोन वरिष्ठ नागरिक का है और वे इसी से HELLO कोड भेजेंगे।",
    "हा फोन ज्येष्ठ नागरिकाचा आहे आणि ते यावरूनच HELLO कोड पाठवतील, याची मी खात्री देतो/देते.",
    "Main confirm karta/karti hoon ki yeh phone senior ka hai aur woh isi se HELLO code bhejenge.",
  ],
  "Generate HELLO Code": [
    "HELLO कोड बनाएं",
    "HELLO कोड तयार करा",
    "HELLO Code Banayein",
  ],
  "Registered Numbers": [
    "जोड़े गए नंबर",
    "जोडलेले नंबर",
    "Jode gaye Numbers",
  ],
  "No phone numbers registered yet.": [
    "अभी कोई नंबर नहीं जोड़ा गया।",
    "अजून नंबर जोडलेला नाही.",
    "Abhi koi number nahi joda gaya.",
  ],
  "HELLO code": [
    "HELLO कोड",
    "HELLO कोड",
    "HELLO code",
  ],
  "Waiting for HELLO": [
    "HELLO का इंतज़ार",
    "HELLO ची प्रतीक्षा",
    "HELLO ka intezaar",
  ],
  "Verified": [
    "सत्यापित",
    "पडताळलेला",
    "Verified",
  ],
  "Paused": [
    "रोका हुआ",
    "थांबवलेला",
    "Roka hua",
  ],
  "Pause": [
    "रोकें",
    "थांबवा",
    "Rokein",
  ],
  "Preferences saved.": [
    "सेटिंग सेव हो गई।",
    "सेटिंग जतन झाली.",
    "Settings save ho gayi.",
  ],
  "Could not update preferences.": [
    "सेटिंग सेव नहीं हो सकी।",
    "सेटिंग जतन झाली नाही.",
    "Settings save nahi ho saki.",
  ],
  "Your data export has been downloaded.": [
    "आपका डेटा डाउनलोड हो गया।",
    "तुमचा डेटा डाउनलोड झाला.",
    "Aapka data download ho gaya.",
  ],
  "Export failed.": [
    "डेटा डाउनलोड नहीं हो सका।",
    "डेटा डाउनलोड झाला नाही.",
    "Data download nahi ho saka.",
  ],
  "Accessibility & Account": [
    "पहुंच और खाता",
    "सुलभता आणि खाते",
    "Accessibility aur Account",
  ],
  "Customize text size, contrast, theme, emergency contacts, feedback, and privacy controls.": [
    "टेक्स्ट का आकार, कंट्रास्ट, थीम, आपातकालीन संपर्क, फीडबैक और निजता की सेटिंग बदलें।",
    "अक्षरांचा आकार, कॉन्ट्रास्ट, थीम, आपत्कालीन संपर्क, अभिप्राय आणि गोपनीयता सेटिंग बदला.",
    "Text size, contrast, theme, emergency contacts, feedback aur privacy settings badlein.",
  ],
  "Display & Language": [
    "डिस्प्ले और भाषा",
    "डिस्प्ले आणि भाषा",
    "Display aur Bhasha",
  ],
  "Preferred Language": [
    "पसंद की भाषा",
    "पसंतीची भाषा",
    "Pasand ki Bhasha",
  ],
  "Text Size": [
    "टेक्स्ट का आकार",
    "अक्षरांचा आकार",
    "Text Size",
  ],
  "High Contrast": [
    "हाई कंट्रास्ट",
    "हाय कॉन्ट्रास्ट",
    "High Contrast",
  ],
  "On": [
    "चालू",
    "सुरू",
    "On",
  ],
  "Off": [
    "बंद",
    "बंद",
    "Off",
  ],
  "Theme": [
    "थीम",
    "थीम",
    "Theme",
  ],
  "Emergency Contacts": [
    "आपातकालीन संपर्क",
    "आपत्कालीन संपर्क",
    "Emergency Contacts",
  ],
  "Name": [
    "नाम",
    "नाव",
    "Naam",
  ],
  "Relationship": [
    "रिश्ता",
    "नाते",
    "Rishta",
  ],
  "Phone number": [
    "फोन नंबर",
    "फोन नंबर",
    "Phone number",
  ],
  "Add Contact": [
    "संपर्क जोड़ें",
    "संपर्क जोडा",
    "Contact Jodein",
  ],
  "Could not save this contact.": [
    "संपर्क सेव नहीं हो सका।",
    "संपर्क जतन झाला नाही.",
    "Contact save nahi ho saka.",
  ],
  "Remove contact": [
    "संपर्क हटाएं",
    "संपर्क हटवा",
    "Contact hatayein",
  ],
  "Share Feedback": [
    "अपनी राय दें",
    "अभिप्राय द्या",
    "Feedback Dein",
  ],
  "Feedback category": [
    "फीडबैक का प्रकार",
    "अभिप्रायाचा प्रकार",
    "Feedback ka prakaar",
  ],
  "General Experience": [
    "सामान्य अनुभव",
    "सामान्य अनुभव",
    "General Experience",
  ],
  "Scam Shield": [
    "स्कैम जांच",
    "फसवणूक तपासणी",
    "Scam Shield",
  ],
  "Accessibility": [
    "उपयोग में आसानी",
    "वापरातील सुलभता",
    "Accessibility",
  ],
  "Report a Problem": [
    "समस्या बताएं",
    "समस्या कळवा",
    "Samasya Batayein",
  ],
  "Rating": [
    "रेटिंग",
    "रेटिंग",
    "Rating",
  ],
  "stars": [
    "स्टार",
    "स्टार",
    "stars",
  ],
  "Feedback message": [
    "फीडबैक संदेश",
    "अभिप्राय संदेश",
    "Feedback message",
  ],
  "How can we make Buddy easier for you?": [
    "हम बडी को आपके लिए और आसान कैसे बनाएं?",
    "बडी तुमच्यासाठी आणखी सोपे कसे करता येईल?",
    "Hum Buddy ko aapke liye aur aasaan kaise banayein?",
  ],
  "Submit Feedback": [
    "राय भेजें",
    "अभिप्राय पाठवा",
    "Feedback Bhejein",
  ],
  "Thank you! Feedback submitted.": [
    "धन्यवाद! आपकी राय मिल गई।",
    "धन्यवाद! तुमचा अभिप्राय मिळाला.",
    "Dhanyavaad! Feedback mil gaya.",
  ],
  "Could not send feedback.": [
    "राय नहीं भेजी जा सकी।",
    "अभिप्राय पाठवता आला नाही.",
    "Feedback nahi bheja ja saka.",
  ],
  "Change Password": [
    "पासवर्ड बदलें",
    "पासवर्ड बदला",
    "Password Badlein",
  ],
  "Current password": [
    "मौजूदा पासवर्ड",
    "सध्याचा पासवर्ड",
    "Abhi ka password",
  ],
  "New password (at least 8 characters)": [
    "नया पासवर्ड (कम से कम 8 अक्षर)",
    "नवीन पासवर्ड (किमान 8 अक्षरे)",
    "Naya password (kam se kam 8 akshar)",
  ],
  "Password changed. Your other devices have been signed out.": [
    "पासवर्ड बदल गया। आपके बाकी डिवाइस लॉग आउट कर दिए गए हैं।",
    "पासवर्ड बदलला. तुमची इतर उपकरणे साइन आउट केली आहेत.",
    "Password badal gaya. Aapke baaki devices sign out kar diye gaye hain.",
  ],
  "Could not change the password.": [
    "पासवर्ड नहीं बदल सका।",
    "पासवर्ड बदलता आला नाही.",
    "Password nahi badal saka.",
  ],
  "Your Data & Privacy": [
    "आपका डेटा और निजता",
    "तुमचा डेटा आणि गोपनीयता",
    "Aapka Data aur Privacy",
  ],
  "Download a copy of your records or permanently delete your account.": [
    "अपने डेटा की कॉपी डाउनलोड करें या खाता हमेशा के लिए हटाएं।",
    "तुमच्या नोंदींची प्रत डाउनलोड करा किंवा खाते कायमचे हटवा.",
    "Apne data ki copy download karein ya account hamesha ke liye delete karein.",
  ],
  "Export My Data": [
    "मेरा डेटा डाउनलोड करें",
    "माझा डेटा डाउनलोड करा",
    "Mera Data Download Karein",
  ],
  "Delete Account": [
    "खाता हटाएं",
    "खाते हटवा",
    "Account Delete Karein",
  ],
  "Delete your account permanently?": [
    "खाता हमेशा के लिए हटाएं?",
    "खाते कायमचे हटवायचे?",
    "Account hamesha ke liye delete karein?",
  ],
  "This removes your profile, check-ins, reminders, and conversations immediately.": [
    "इससे आपकी प्रोफाइल, चेक-इन, रिमाइंडर और बातचीत तुरंत हट जाएंगी।",
    "यामुळे तुमची प्रोफाइल, चेक-इन, स्मरणपत्रे आणि संवाद लगेच हटतील.",
    "Isse aapki profile, check-ins, reminders aur chats turant hat jayenge.",
  ],
  "Could not delete the account. Please try again.": [
    "खाता नहीं हट सका। कृपया फिर से कोशिश करें।",
    "खाते हटवता आले नाही. कृपया पुन्हा प्रयत्न करा.",
    "Account delete nahi ho saka. Kripya phir se try karein.",
  ],
  "Cancel": [
    "रद्द करें",
    "रद्द करा",
    "Cancel",
  ],
  "Confirm Delete": [
    "हां, हटाएं",
    "होय, हटवा",
    "Haan, Delete Karein",
  ],
  "Incorrect email or password.": [
    "ईमेल या पासवर्ड गलत है।",
    "ईमेल किंवा पासवर्ड चुकीचा आहे.",
    "Email ya password galat hai.",
  ],
  "An account with this email already exists.": [
    "इस ईमेल से खाता पहले से है।",
    "या ईमेलचे खाते आधीच आहे.",
    "Is email se account pehle se hai.",
  ],
  "Too many requests. Please wait briefly and try again.": [
    "बहुत बार कोशिश हुई। थोड़ा रुककर फिर कोशिश करें।",
    "खूप वेळा प्रयत्न झाला. थोडे थांबून पुन्हा प्रयत्न करा.",
    "Bahut baar try hua. Thoda rukkar phir try karein.",
  ],
  "Unable to reach the server. Please check your connection and try again.": [
    "सर्वर से संपर्क नहीं हो सका। इंटरनेट जांचें और फिर कोशिश करें।",
    "सर्व्हरशी संपर्क झाला नाही. इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.",
    "Server se sampark nahi ho saka. Internet check karein aur phir try karein.",
  ],
  "Something went wrong. Please try again.": [
    "कुछ गड़बड़ हो गई। कृपया फिर से कोशिश करें।",
    "काहीतरी चूक झाली. कृपया पुन्हा प्रयत्न करा.",
    "Kuch gadbad ho gayi. Kripya phir se try karein.",
  ],
  "Invite code is invalid or expired.": [
    "इनवाइट कोड गलत है या उसका समय खत्म हो गया है।",
    "निमंत्रण कोड चुकीचा आहे किंवा मुदत संपली आहे.",
    "Invite code galat hai ya expire ho gaya hai.",
  ],
  "The current password is incorrect.": [
    "मौजूदा पासवर्ड गलत है।",
    "सध्याचा पासवर्ड चुकीचा आहे.",
    "Abhi ka password galat hai.",
  ],
  "AI service is temporarily busy. Please wait a few seconds and try again.": [
    "AI सेवा अभी व्यस्त है। कुछ सेकंड रुककर फिर कोशिश करें।",
    "AI सेवा सध्या व्यस्त आहे. काही सेकंद थांबून पुन्हा प्रयत्न करा.",
    "AI service abhi busy hai. Kuch second rukkar phir try karein.",
  ],
} as const satisfies Record<string, readonly [string, string, string]>;

export type TextKey = keyof typeof STRINGS;

export const TEXT_SIZE_LABEL: Record<TextSize, TextKey> = { sm: 'Small', normal: 'Medium', lg: 'Large', xl: 'Extra large' };

const COLUMN: Record<Exclude<SupportedLanguage, 'en'>, 0 | 1 | 2> = { hi: 0, mr: 1, hinglish: 2 };

/** Translator for interface text. */
export function getTranslator(language: SupportedLanguage): (text: TextKey) => string {
  return (text) => (language === 'en' ? text : STRINGS[text][COLUMN[language]]);
}

/** For text that arrives at runtime (server messages, lesson categories): unknown text is shown as is. */
export function translateDynamic(language: SupportedLanguage, text: string): string {
  if (language === 'en' || !Object.hasOwn(STRINGS, text)) return text;
  return STRINGS[text as TextKey][COLUMN[language]];
}
