# Golu Pigeon Net Service (Professional Bird Netting Website)

एक आधुनिक, हाई-कन्वर्जन और रिस्पॉन्सिव वेबसाइट जो **Golu Pigeon Net Service** के लिए बनाई गई है। इसमें ग्राहक समीक्षाओं के लिए **कस्टम डेटाबेस (Custom Database)** और **फोटो अपलोड (Photo Upload)** सिस्टम इन-बिल्ट है।

---

## 🌟 मुख्य विशेषताएं (Key Features)

1. **प्रीमियम और मॉडर्न डिज़ाइन (Rich Aesthetics)**:
   - डार्क नेवी, एमराल्ड ग्रीन और सियान का प्रीमियम कलर पैलेट
   - मोबाइल, टैबलेट और डेस्कटॉप के लिए 100% रिस्पॉन्सिव
   - हेडर में डायरेक्ट कॉल और व्हाट्सऐप क्विक बटन्स
   - फ्लोटिंग मोबाइल एक्शन बार (Call Now, Free Inspection, WhatsApp)

2. **कस्टम रिव्यू डेटाबेस & फोटो अपलोड (Customer Review System with Custom DB)**:
   - **Custom Database**: ब्राउज़र का आधुनिक **IndexedDB** रिलेशनल इंजन (ऑटो-फॉल-बैक to `localStorage` & `REST API`)।
   - **Photo Upload**: कस्टमर्स अपनी बालकनी या नेट की फोटो सीधे रिव्यू फॉर्म में ड्रैग-एंड-ड्रॉप या अपलोड कर सकते हैं।
   - **Auto Image Compressor**: मोबाइल से ली गई बड़ी फाइल्स को ब्राउज़र कैनवास तकनीक से ऑटो-ऑप्टिमाइज़ करके डेटाबेस में सुरक्षित करता है।
   - **Interactive 5-Star Selector**: लाइव रेटिंग सलेक्शन व टेक्स्ट स्टेटस।
   - **Filters & Sorting**: 'All Reviews', 'With Photos Only', '5 Stars Only', और 'Newest First' फ़िल्टरिंग।
   - **Full Lightbox Zoom**: किसी भी रिव्यू की फोटो पर क्लिक करके फुल-स्क्रीन में देखने की सुविधा।
   - **JSON Backup & Reset**: डेटाबेस को एक क्लिक में JSON बैकअप डाउनलोड या डिफ़ॉल्ट पर रीसेट करने की सुविधा।

3. **इंटरैक्टिव प्राइस कैलकुलेटर (Interactive Price Estimator)**:
   - बालकनी की लम्बाई और ऊंचाई (फीट में) डालें।
   - नेट क्वालिटी चुनें (Garware HDPE 1mm, 1.5mm, Invisible Monofilament, SS Spikes)।
   - तुरंत कुल स्क्वायर फीट और अनुमानित लागत (₹) कैलकुलेट होकर आती है।
   - 1-क्लिक "Book on WhatsApp" बटन से पूरी माप व्हाट्सऐप पर मैसेज बन जाती है।

4. **सर्विसेज और वर्क गैलरी (Services & High-Res Gallery)**:
   - Balcony Pigeon Safety Nets
   - Anti-Bird Spikes (SS 304 on AC/Ledges)
   - Duct Area & Shaft Netting
   - Children & Pet Safety Nets
   - Window & Terrace Netting
   - Cricket & Sports Practice Nets
   - Before vs After कम्पेरिजन सेक्शन

5. **लीड जेनरेशन & बुकिंग (Instant Booking & WhatsApp Quotes)**:
   - फ्री साइट मेज़रमेंट / इंस्पेक्शन बुक करने का फॉर्म
   - डायरेक्ट व्हाट्सऐप चैट इंटिग्रेशन (+91 96549 26882)

---

## 🚀 वेबसाइट कैसे चलाएं (How to Run)

आप इस वेबसाइट को दो आसान तरीकों से चला सकते हैं:

### तरीका 1: सीधे ब्राउज़र में खोलें (Direct Browser - Zero Installation)
1. फोल्डर में मौजूद `index.html` फाइल पर डबल-क्लिक करें।
2. वेबसाइट तुरंत किसी भी ब्राउज़र (Google Chrome, Edge, Brave, Safari) में खुल जाएगी।
3. कस्टम डेटाबेस ब्राउज़र के **IndexedDB** में पूरी तरह काम करेगा (फोटो अपलोड और रिव्यू स्टोरेज सहित)।

### तरीका 2: लोकल सर्वर चलाएं (Built-in Local Web Server)
1. फोल्डर में मौजूद `start_server.bat` फाइल पर डबल-क्लिक करें।
2. यह विंडोज़ के बिल्ट-इन पॉवरशेल की मदद से `http://localhost:8080/` पर लोकल सर्वर और REST API चालू कर देगा और ब्राउज़र अपने आप खुल जाएगा।
3. इससे रिव्यू सीधे `data/reviews.json` फाइल में भी सेव हो जाते हैं।

---

## 📁 प्रोजेक्ट स्ट्रक्चर (Project Structure)

```
komal pigeon/
├── index.html            # मुख्य वेबपेज (HTML5, सिमेंटिक स्ट्रक्चर, SEO मेटा)
├── style.css             # मॉडर्न CSS3 डिज़ाइन सिस्टम (फ्लेक्स, ग्रिड, मोशन)
├── app.js                # IndexedDB डेटाबेस, फोटो कंप्रेसर, कैलकुलेटर लॉजिक
├── server.ps1            # विंडोज़ बिल्ट-इन पॉवरशेल HTTP & REST API सर्वर
├── start_server.bat      # 1-क्लिक सर्वर लांचर
├── data/
│   └── reviews.json      # कस्टम डेटाबेस की बैकअप / इनिशियल सीड डेटा फाइल
└── assets/
    └── images/
        ├── hero-net.jpg        # प्रीमियम बालकनी नेट हीरो इमेज
        ├── bird-spikes.jpg     # स्टेनलेस स्टील बर्ड स्पाइक्स इमेज
        ├── balcony-net.jpg     # बालकनी सेफ्टी नेट इमेज
        ├── duct-net.jpg        # डक्ट एरिया सेफ्टी नेट इमेज
        ├── review-sample-1.jpg # कस्टमर बालकनी रिव्यू फोटो
        └── review-sample-2.jpg # कस्टमर विंडो रिव्यू फोटो
```

---

## ⚙️ कस्टमाइज़ेशन (Customization)

- **फोन नंबर / व्हाट्सऐप बदलें**: `index.html` और `app.js` में `9654926882` को अपने नंबर से बदलें।
- **रेट / प्राइसिंग बदलें**: `index.html` में `#calcNetType` के अंदर वैल्यू (जैसे 14, 18, 24) को अपनी इच्छानुसार बदल सकते हैं।
- **सर्विस एरिया**: `index.html` के Areas सेक्शन में अपनी लोकेशन के नाम जोड़ सकते हैं।
