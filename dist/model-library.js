const modelLibrary = [
  {
    id: "e5",
    name: "Multilingual E5 Small",
    task: "Семантический поиск",
    source: "Hugging Face · intfloat",
    url: "https://huggingface.co/intfloat/multilingual-e5-small/blob/614241f622f53c4eeff9890bdc4f31cfecc418b3/README.md",
    license: "MIT",
    use: "Инженер ищет в англоязычной базе инструкцию по русскому описанию сбоя. E5 обучали сближать векторы связанных текстов и отдалять посторонние. Векторы инструкций можно вычислить заранее. При запросе остаётся вычислить один вектор и найти ближайшие.",
    limits:
      "Текст после 512 токенов обрезается. Длинные инструкции делите на фрагменты с заголовками. Префиксы query: и passage: нужны и для русского языка. Коды ошибок и хеши отдельно проверьте лексическим поиском.",
    install:
      "python -m pip install torch==2.8.0 sentence-transformers==5.1.2 transformers==4.57.1",
    code: `from sentence_transformers import SentenceTransformer

model = SentenceTransformer(
    "intfloat/multilingual-e5-small", device="cpu",
    revision="614241f622f53c4eeff9890bdc4f31cfecc418b3",
)
docs = ["Restore a Postgres database from a backup.",
        "Rotate the API signing key."]
index = model.encode(["passage: " + d for d in docs], normalize_embeddings=True)
query = model.encode("query: Как восстановить базу из бэкапа?", normalize_embeddings=True)
scores = index @ query
for i in scores.argsort()[::-1]:
    print(round(float(scores[i]), 3), docs[i])

# Проверено на CPU, Python 3.11:
# 0.857 Restore a Postgres database from a backup.
# 0.774 Rotate the API signing key.`,
    gate: "Пример цели. Отложите 100 реальных вопросов с размеченной инструкцией. Сравните с BM25 на тех же фрагментах. Для допуска релевантная инструкция должна войти в топ-5 хотя бы в 85 случаях, а доля успехов на русских вопросах должна быть не ниже BM25.",
  },
  {
    id: "minilm",
    name: "MS MARCO MiniLM L6 v2",
    task: "Переранжирование",
    source: "Hugging Face · Cross-Encoder",
    url: "https://huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2/blob/233902d25c440f23af6f7d6e94d2946bac0bee0a/README.md",
    license: "Apache-2.0",
    use: "Поиск уже нашёл 20 инструкций. Чтобы поднять точный ответ выше общего совпадения, модель совместно читает вопрос и каждую инструкцию. Её обучали оценивать релевантность англоязычных пассажей на MS MARCO.",
    limits:
      "Каждая пара требует отдельной оценки, поэтому время растёт с числом кандидатов. Модель не вернёт пропущенную на этапе поиска инструкцию. Баллы подходят для сортировки внутри запроса. Для русского языка потребуется отдельная проверка.",
    install:
      "python -m pip install torch==2.8.0 sentence-transformers==5.1.2 transformers==4.57.1",
    code: `from sentence_transformers import CrossEncoder

model = CrossEncoder(
    "cross-encoder/ms-marco-MiniLM-L6-v2", device="cpu",
    revision="233902d25c440f23af6f7d6e94d2946bac0bee0a",
)
query = "How can I rotate an expired API key?"
candidates = ["Rotate the API key in the credentials panel.",
              "Check if the database backup finished.",
              "An expired key returns HTTP 401."]
scores = model.predict([(query, doc) for doc in candidates])
for score, doc in sorted(zip(scores, candidates), reverse=True):
    print(round(float(score), 3), doc)

# Проверено на CPU, Python 3.11:
# 4.212 Rotate the API key in the credentials panel.
# -4.471 An expired key returns HTTP 401.
# -11.278 Check if the database backup finished.`,
    gate: "Пример цели. На 100 новых англоязычных вопросах сохраните первые 20 результатов базового поиска. Разметьте релевантность вслепую. Принимайте второй этап при росте nDCG@5 минимум на 0,03 и добавочном p95 до 200 мс на целевой машине при обычной нагрузке.",
  },
  {
    id: "whisper",
    name: "Whisper tiny",
    task: "Распознавание речи",
    source: "OpenAI · Whisper",
    url: "https://github.com/openai/whisper/tree/31243bad24cc746f07d4c8bfdd2d974872cb1803",
    license: "MIT · оригинальные веса OpenAI",
    use: "Превратите голосовой отчёт о сбое в черновик для тикета. На обучении энкодер получал звук, а декодер учился предсказывать следующий токен расшифровки. Здесь используется многоязычный tiny. Для первого прогона берём 11 секунд речи из тестов авторов.",
    limits:
      "Понадобится ffmpeg в PATH. В шуме и в паузах модель может дописывать слова. Названия токенов, имена сервисов и номера заявок стоит сверять с аудио. При переходе с английского примера на русские записи смените language на ru.",
    install: `# macOS: brew install ffmpeg  |  Debian/Ubuntu: sudo apt-get install ffmpeg
python -m pip install torch==2.8.0 openai-whisper==20250625
curl -fL -o jfk.flac https://raw.githubusercontent.com/openai/whisper/31243bad24cc746f07d4c8bfdd2d974872cb1803/tests/jfk.flac`,
    code: `import hashlib
from pathlib import Path
import whisper

# load_model downloads the weights and validates their SHA-256.
model = whisper.load_model("tiny", device="cpu", download_root="weights")
assert hashlib.sha256(Path("weights/tiny.pt").read_bytes()).hexdigest() == (
    "65147644a518d12f04e32d6f3b26facc3f8dd46e5390956a9424a650c0ce22b9"
)
assert hashlib.sha256(Path("jfk.flac").read_bytes()).hexdigest() == (
    "63a4b1e4c1dc655ac70961ffbf518acd249df237e5a0152faae9a4a836949715"
)
result = model.transcribe("jfk.flac", language="en", task="transcribe", fp16=False)
print(result["text"].strip())

# Проверено на CPU, Python 3.11. Вывод в одну строку:
# And so my fellow Americans ask not what your country can do for you
# ask what you can do for your country.`,
    gate: "Пример цели. Возьмите 50 записей с согласованными эталонными расшифровками. Отделите дикторов теста от настроечной выборки. Допуск для черновика тикета — WER не выше 20% и обработка минуты звука быстрее минуты на целевой машине. Ошибки в названиях сервисов считайте отдельно.",
  },
  {
    id: "vit",
    name: "ViT Base · patch16-224",
    task: "Классификация изображений",
    source: "Hugging Face · Google",
    url: "https://huggingface.co/google/vit-base-patch16-224/blob/3f49326eb077187dfe1c2a2bb15fbd74e6ab91e3/README.md",
    license: "Apache-2.0",
    use: "Проверьте, какие категории фотокаталога уже покрыты готовой моделью. ViT делит изображение на квадраты 16 × 16, соединяет их признаки через attention и выдаёт баллы 1 000 классов ImageNet. В примере используется фотография кошки Chelsea из scikit-image.",
    limits:
      "Классы ImageNet заданы заранее. Свой артикул или тип дефекта потребует размеченных примеров и обучения новой классификационной головы. Даже для посторонней картинки модель выберет один из знакомых классов.",
    install:
      "python -m pip install torch==2.8.0 torchvision==0.23.0 transformers==4.57.1 scikit-image==0.25.2",
    code: `import torch
from PIL import Image
from skimage import data
from transformers import ViTImageProcessor, ViTForImageClassification

repo = "google/vit-base-patch16-224"
rev = "3f49326eb077187dfe1c2a2bb15fbd74e6ab91e3"
processor = ViTImageProcessor.from_pretrained(repo, revision=rev)
model = ViTForImageClassification.from_pretrained(repo, revision=rev).eval()
image = Image.fromarray(data.chelsea())
inputs = processor(images=image, return_tensors="pt")
with torch.inference_mode():
    probs = model(**inputs).logits[0].softmax(dim=-1)
for i in probs.topk(3).indices.tolist():
    print(model.config.id2label[i], round(probs[i].item(), 3))

# Проверено на CPU, Python 3.11:
# Egyptian cat 0.977
# tiger cat 0.009
# tabby, tabby cat 0.008`,
    gate: "Пример цели. Выберите 10 нужных категорий с соответствиями в ImageNet. Отложите по 20 снимков каждой категории из другого источника. Допуск — macro-F1 от 0,85 на этих снимках. Для неподдерживаемых предметов отдельно измерьте долю уверенных ложных ответов.",
  },
  {
    id: "langid",
    name: "langid.py · 97 языков",
    task: "Определение языка",
    source: "PyPI · Marco Lui",
    url: "https://pypi.org/project/langid/1.1.6/",
    license: "BSD · 2 условия",
    use: "Направляйте входящие тикеты в языковые очереди до запуска тяжёлой модели. Предобученный наивный байесовский классификатор использует частоты байтовых n-грамм. Веса включены в пакет. На CPU с Python 3.11 проверен пример ниже — он вывел en и ru для первых предложений статьи 1 Всеобщей декларации прав человека.",
    limits:
      "На коротком сообщении «OK», в логе или в смешанном тексте язык может определиться неверно. Необработанный балл classify() не является вероятностью. Оставьте общую очередь для сообщений, на которых маршрутизация часто ошибается.",
    install: "python -m pip install langid==1.1.6 numpy==1.26.4",
    code: `import hashlib
import langid
from langid.langid import model

# The SHA-256 covers the encoded model bytes shipped in the release.
assert hashlib.sha256(model).hexdigest() == (
    "e2d675b6d0f511cbb5317b4770c9289754b7338dec97fce660ff09c91b3d95a7"
)
samples = [
    ("en", "All human beings are born free and equal in dignity and rights."),
    ("ru", "Все люди рождаются свободными и равными в своем достоинстве и правах."),
]
for expected, text in samples:
    label, _ = langid.classify(text)
    assert label == expected
    print(label)`,
    gate: "Пример цели. Разметьте вручную 300 новых тикетов с несколькими языками, короткими сообщениями и логами. Зафиксируйте долю верной маршрутизации по каждому языку. Цель пилота — от 95% верных среди автоматически распределённых при покрытии от 80% всех тикетов.",
  },
];
