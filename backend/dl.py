import urllib.request
import certifi
import ssl
import shutil

urls = [
    ("https://images.unsplash.com/photo-1542204165-65bf26472b9b?q=80&w=1000&auto=format&fit=crop", "real_landscape.jpg"),
    ("https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop", "real_face.jpg"),
    ("https://images.unsplash.com/photo-1543852786-1cf6624b9987?q=80&w=1000&auto=format&fit=crop", "real_cat.jpg")
]

ctx = ssl.create_default_context(cafile=certifi.where())
req_headers = {'User-Agent': 'Mozilla/5.0'}

for url, filename in urls:
    req = urllib.request.Request(url, headers=req_headers)
    with urllib.request.urlopen(req, context=ctx) as response, open(f'C:/Users/Paresh/deepfake_detector/backend/test_diverse/{filename}', 'wb') as out_file:
        shutil.copyfileobj(response, out_file)
    print(f"Downloaded {filename}")
