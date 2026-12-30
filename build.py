# Run: npx sass --no-source-map src/style.scss src/style.css && python3 build.py
import base64
r=lambda f:open('src/'+f,encoding='utf-8').read()
logo='data:image/jpeg;base64,'+base64.b64encode(open('src/logo.jpg','rb').read()).decode()
open('truckii.html','w',encoding='utf-8').write(r('index.html').replace('LOGO_SRC',logo).replace('/*CSS*/',r('style.css')).replace('<!--XML-->',r('data.xml')).replace('/*JS*/',r('app.js')))
