# 🛡️ Cyber Security Dashboard

ផ្ទាំងព័ត៌មាន Cyber Security ជាភាសាខ្មែរ ដែលប្រមូលព័ត៌មានសន្តិសុខបច្ចេកវិទ្យាពីប្រភពធំៗនៅជុំវិញពិភពលោក ហើយបង្ហាញក្នុងទំព័រតែមួយ អាចបើកមើលលើទូរស័ព្ទបាន។

**បើកមើលផ្ទាល់៖** https://nerusaretto.github.io/cyber-dashboard/

## មុខងារ

- បង្ហាញព័ត៌មានទាំងអស់ (រហូតដល់ ១០០ រឿង) តម្រៀបតាមពេលវេលាថ្មីបំផុត អាចអូសចុះក្រោមមើលដល់ចុងបញ្ជី
- បង្ហាញម៉ោងធ្វើបច្ចុប្បន្នភាពចុងក្រោយ និងចំនួនប្រភពដែលទាញបាន (ឧទាហរណ៍ ប្រភព 10/10)
- ធ្វើបច្ចុប្បន្នភាពដោយស្វ័យប្រវត្តិរៀងរាល់ ៣០ នាទី តាមរយៈ GitHub Actions
- ជា PWA អាចដំឡើងលើអេក្រង់ដើមទូរស័ព្ទ (Add to Home Screen) ហើយបើកដូចកម្មវិធីធម្មតា
- ផ្ទៃបង្ហាញជាភាសាខ្មែរ
- មានរបៀបងងឹត និងរបៀបភ្លឺ (Dark / Light mode) អាចប្តូរបាន ហើយចងចាំជម្រើសរបស់អ្នក
- រចនាប័ទ្មទំនើប (Modern UI) សមស្របគ្រប់ទំហំអេក្រង់ និងមានប្រអប់ស្វែងរកព័ត៌មាន

## ប្រភពព័ត៌មាន

ព័ត៌មានត្រូវបានទាញពីប្រភពចំនួន ១០៖

1. CyberScoop
2. The Hacker News
3. BleepingComputer
4. Krebs on Security
5. CyberPress
6. Dark Reading
7. SecurityWeek
8. The Record
9. Help Net Security
10. Infosecurity Magazine

## របៀបដំណើរការ

1. GitHub Actions ដំណើរការ `scripts/fetch-news.py` រៀងរាល់ ៣០ នាទី (តាមកាលវិភាគ cron) ដើម្បីទាញ RSS feed ពីប្រភពទាំង ១០
2. លទ្ធផលត្រូវបានសរសេរទៅឯកសារ `news.json` ហើយ commit ចូល branch `main` ដោយស្វ័យប្រវត្តិ
3. ទំព័រ web អាន `news.json` ពីទីតាំងតែមួយ (same origin) ដូច្នេះមិនមានបញ្ហា CORS ទេ
4. ប្រសិនបើ `news.json` មិនមាន ឬចាស់ពេក ទំព័រនឹងទាញព័ត៌មានផ្ទាល់តាមរយៈ proxy ជាជម្រើសបម្រុង
5. Service worker ប្រើយុទ្ធសាស្ត្រ network-first ដើម្បីឱ្យអ្នកប្រើទទួលបានទិន្នន័យថ្មីជានិច្ច

ចំណាំ៖ កាលវិភាគ GitHub Actions អាចយឺតជាង ៣០ នាទីក្នុងករណីខ្លះ ព្រោះជាសេវាកម្មឥតគិតថ្លៃ ហើយប្រព័ន្ធនឹង commit តែនៅពេលព័ត៌មានមានការផ្លាស់ប្តូរប៉ុណ្ណោះ។

## រចនាសម្ព័ន្ធឯកសារ

| ឯកសារ | តួនាទី |
|---|---|
| `index.html` | ទំព័រដើម |
| `app.js` | ទាញ និងបង្ហាញព័ត៌មាន |
| `style.css` | រចនាប័ទ្ម និងពណ៌ |
| `manifest.json` | ការកំណត់ PWA សម្រាប់ដំឡើងលើទូរស័ព្ទ |
| `service-worker.js` | Cache និងការដំណើរការ offline |
| `news.json` | ទិន្នន័យព័ត៌មានដែល GitHub Actions បង្កើត |
| `scripts/fetch-news.py` | ស្គ្រីបទាញ RSS feed ពីប្រភពទាំង ១០ |
| `.github/workflows/fetch-news.yml` | កាលវិភាគ GitHub Actions (រៀងរាល់ ៣០ នាទី) |

## ដំណើរការលើកុំព្យូទ័រផ្ទាល់ខ្លួន

```bash
git clone https://github.com/nerusaretto/cyber-dashboard.git
cd cyber-dashboard
python -m http.server 8000
```

បន្ទាប់មកបើក http://localhost:8000 ក្នុង browser។

## បច្ចេកវិទ្យា

- HTML, CSS, JavaScript (មិនប្រើ framework)
- Python សម្រាប់ទាញ RSS feed
- GitHub Actions សម្រាប់ធ្វើបច្ចុប្បន្នភាពដោយស្វ័យប្រវត្តិ
- GitHub Pages សម្រាប់បង្ហោះគេហទំព័រ
