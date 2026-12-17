# Genera src/components/bibliotecaIconos.ts desde Lucide (ISC).
# Uso: npm pack lucide-static && tar -xzf lucide-static-*.tgz && python3 scripts/generar-iconos.py package/icons src/components/bibliotecaIconos.ts
import re, sys, json, pathlib
src = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2])
# clave: (lucide, etiqueta, palabras clave para buscar y para adivinar por nombre)
L = [
 ("carrito","shopping-cart","Súper","super supermercado coto dia carrefour chango compras"),
 ("canasta","shopping-basket","Almacén","almacen maxi maxidescuento mayorista despensa"),
 ("bolsa","shopping-bag","Compras","compras shopping mercado libre"),
 ("tienda","store","Negocio","negocio local kiosco"),
 ("manzana","apple","Verdulería","verduleria fruta verdura"),
 ("zanahoria","carrot","Dietética","dietetica natural"),
 ("carne","beef","Carnicería","carniceria carne asado"),
 ("pescado","fish","Pescado","pescaderia pescado"),
 ("medialuna","croissant","Panadería","panaderia pan facturas medialunas"),
 ("galletita","cookie","Golosinas","golosinas galletitas snacks"),
 ("huevo","egg","Huevos","huevos granja"),
 ("leche","milk","Lácteos","leche lacteos"),
 ("vino","wine","Vino","vino bebidas alcohol"),
 ("cerveza","beer","Cerveza","cerveza birra fernet bar"),
 ("cafe","coffee","Café","cafe cafeteria desayuno merienda"),
 ("gaseosa","cup-soda","Bebidas","bebidas gaseosa jugo"),
 ("pizza","pizza","Pizza","pizza pizzeria"),
 ("sanguche","sandwich","Comida rápida","sanguche hamburguesa comida rapida"),
 ("cubiertos","utensils","Restaurante","restaurante comer afuera almuerzo cena"),
 ("chef","chef-hat","Cocina","cocina comida vianda"),
 ("helado","ice-cream-cone","Helado","helado heladeria postre"),
 ("caramelo","candy","Dulces","dulces caramelos"),
 ("ensalada","salad","Comida sana","sano ensalada vegano"),
 ("sopa","soup","Vianda","vianda sopa"),
 ("auto","car","Auto","auto coche vehiculo"),
 ("taxi","car-taxi-front","Taxi","taxi remis uber cabify didi"),
 ("colectivo","bus","Colectivo","colectivo bondi sube transporte"),
 ("tren","train-front","Tren","tren subte"),
 ("avion","plane","Viajes","viaje vuelo avion vacaciones"),
 ("moto","motorbike","Moto","moto motocicleta"),
 ("bici","bike","Bici","bici bicicleta"),
 ("monopatin","scooter","Monopatín","monopatin"),
 ("combustible","fuel","Nafta","nafta combustible ypf shell axion"),
 ("estacionamiento","square-parking","Estacionamiento","estacionamiento cochera peaje"),
 ("valija","luggage","Vacaciones","vacaciones valija hotel"),
 ("lampara","lamp","Hogar","hogar deco"),
 ("sillon","sofa","Muebles","muebles sillon"),
 ("cama","bed","Dormitorio","cama colchon"),
 ("baño","bath","Baño","baño"),
 ("enchufe","plug","Electricidad","electricidad"),
 ("rayo","zap","Luz","luz edenor edesur electricidad"),
 ("llama","flame","Gas","gas metrogas garrafa"),
 ("gota","droplet","Agua","agua aysa"),
 ("wifi","wifi","Internet","internet wifi fibra"),
 ("telefono","smartphone","Celular","celular telefono movistar personal claro"),
 ("tele","tv","Tele","tele tv cable streaming"),
 ("notebook","laptop","Tecnología","tecnologia computadora notebook"),
 ("joystick","gamepad-2","Juegos","juegos play videojuegos"),
 ("auriculares","headphones","Música","musica spotify auriculares"),
 ("pelicula","clapperboard","Streaming","netflix prime video youtube disney hbo streaming suscripcion"),
 ("pochoclo","popcorn","Cine","cine pochoclo"),
 ("entrada","ticket","Entradas","entradas recital teatro show"),
 ("bebe","baby","Bebé","bebe pañales"),
 ("ladrillos","toy-brick","Juguetes","juguetes dino regalo chicos"),
 ("rompecabezas","puzzle","Actividades","actividades talleres"),
 ("escuela","school","Colegio","colegio escuela jardin cuota"),
 ("graduacion","graduation-cap","Estudios","estudios facultad curso mba"),
 ("mochila","backpack","Útiles","utiles mochila escolar"),
 ("libro","book-open","Libros","libros lectura"),
 ("paleta","palette","Arte","arte pintura dibujo"),
 ("remera","shirt","Ropa","ropa zara remera modista"),
 ("anteojos","glasses","Óptica","optica anteojos lentes"),
 ("reloj","watch","Accesorios","accesorios reloj"),
 ("joya","gem","Regalos caros","joyeria joya"),
 ("tijera","scissors","Peluquería","peluqueria corte pelo barberia"),
 ("perfume","spray-can","Perfumería","perfumeria perfume limpieza"),
 ("brillo","sparkles","Belleza","belleza estetica uñas maquillaje"),
 ("brocha","paint-roller","Pintura","pintura arreglos"),
 ("martillo","hammer","Arreglos","arreglos reparaciones obra"),
 ("llave","wrench","Mecánico","mecanico taller service"),
 ("pala","shovel","Terreno","terreno obra construccion"),
 ("arbol","trees","Jardín","jardin plantas parque"),
 ("brote","sprout","Plantas","plantas vivero"),
 ("flor","flower-2","Flores","flores"),
 ("perro","dog","Perro","perro"),
 ("gato","cat","Gato","gato"),
 ("pata","paw-print","Mascotas","mascotas veterinaria alimento balanceado"),
 ("pulso","heart-pulse","Salud","salud medico prepaga obra social"),
 ("pastilla","pill","Farmacia","farmacia remedios medicamentos"),
 ("estetoscopio","stethoscope","Médico","medico consulta"),
 ("jeringa","syringe","Vacunas","vacunas analisis"),
 ("hospital","hospital","Prepaga","prepaga clinica osde swiss"),
 ("pesa","dumbbell","Gimnasio","gimnasio entrenamiento gym wellhub plani"),
 ("trofeo","trophy","Deportes","deportes torneo"),
 ("pelota","volleyball","Fútbol","futbol pelota cancha deporte"),
 ("zapatillas","footprints","Running","running correr caminar"),
 ("regalo","gift","Regalos","regalos cumpleaños navidad"),
 ("cotillon","party-popper","Fiestas","fiestas cumpleaños festejo"),
 ("torta","cake","Cumpleaños","cumpleaños torta"),
 ("carpa","tent","Camping","camping"),
 ("montaña","mountain","Escapadas","escapada finde"),
 ("sol","sun","Verano","verano pileta"),
 ("palmera","palmtree","Playa","playa costa"),
 ("ubicacion","map-pin","Salidas","salidas paseo"),
 ("maletin","briefcase","Trabajo","trabajo oficina"),
 ("edificio","building-2","Expensas","expensas consorcio"),
 ("bancoClasico","landmark","Banco","banco mantenimiento cuenta"),
 ("chanchito","piggy-bank","Ahorro","ahorro reserva"),
 ("billetera","wallet","Billetera","billetera efectivo"),
 ("tarjeta","credit-card","Tarjeta","tarjeta credito resumen"),
 ("billete","banknote","Efectivo","efectivo plata"),
 ("monedas","coins","Préstamo","prestamo credito cuota"),
 ("mano_monedas","hand-coins","Transferencia","transferencia transf cuota alimentaria"),
 ("recibo","receipt","Impuestos","impuestos abl afip arba monotributo"),
 ("porcentaje","badge-percent","Descuentos","descuentos reintegro"),
 ("grafico","trending-up","Inversiones","inversiones rendimientos plazo fijo dolar usd"),
 ("apreton","handshake","Ayuda","ayuda familia papa mama"),
 ("personas","users","Familia","familia"),
 ("persona","user-round","Personal","personal propio"),
 ("corazon","heart","Pareja","pareja jime salidas"),
 ("escudo","shield-check","Seguro","seguro auto hogar"),
 ("documento","file-text","Trámites","tramites escribano gestoria"),
 ("calendario","calendar","Mensual","mensual"),
 ("paquete","package","Envíos","envios correo paquete"),
 ("camion","truck","Mudanza","mudanza flete"),
 ("nube","cloud","Nube","google one icloud nube almacenamiento"),
 ("repetir","repeat","Suscripciones","suscripciones linkedin premium meli plus"),
 ("etiqueta","tag","Varios","varios"),
 ("estrella","star","Gustos","gustos caprichos"),
 ("cigarrillo","cigarette","Cigarrillos","cigarrillos tabaco"),
 ("dado","dice-5","Apuestas","apuestas juego quiniela"),
 ("iglesia","church","Iglesia","iglesia donacion"),
]
def tod(tag, a):
    f=lambda k: float(a[k])
    if tag=="path": return a["d"]
    if tag=="circle":
        cx,cy,r=f("cx"),f("cy"),f("r"); return f"M{cx-r:g} {cy:g}a{r:g} {r:g} 0 1 0 {2*r:g} 0a{r:g} {r:g} 0 1 0 {-2*r:g} 0"
    if tag=="ellipse":
        cx,cy,rx,ry=f("cx"),f("cy"),f("rx"),f("ry"); return f"M{cx-rx:g} {cy:g}a{rx:g} {ry:g} 0 1 0 {2*rx:g} 0a{rx:g} {ry:g} 0 1 0 {-2*rx:g} 0"
    if tag=="line": return f"M{a['x1']} {a['y1']}L{a['x2']} {a['y2']}"
    if tag in("polyline","polygon"):
        p=a["points"].split(); d="M"+" L".join(p); return d+("z" if tag=="polygon" else "")
    if tag=="rect":
        x,y,w,h=f("x"),f("y"),f("width"),f("height"); r=float(a.get("rx",0))
        if not r: return f"M{x:g} {y:g}h{w:g}v{h:g}h{-w:g}z"
        return (f"M{x+r:g} {y:g}h{w-2*r:g}a{r:g} {r:g} 0 0 1 {r:g} {r:g}v{h-2*r:g}a{r:g} {r:g} 0 0 1 {-r:g} {r:g}"
                f"h{-(w-2*r):g}a{r:g} {r:g} 0 0 1 {-r:g} {-r:g}v{-(h-2*r):g}a{r:g} {r:g} 0 0 1 {r:g} {-r:g}z")
    raise Exception(tag)
items=[]
for clave,luc,etq,pal in L:
    svg=(src/f"{luc}.svg").read_text()
    ds=[tod(t,dict(re.findall(r'([\w-]+)="([^"]*)"',attrs))) for t,attrs in re.findall(r'<(path|circle|ellipse|line|polyline|polygon|rect)\s([^>]*)/>',svg)]
    items.append((clave.rstrip("_"),etq,pal,ds))
assert len({i[0] for i in items})==len(items)
s=["// Generado desde Lucide (lucide.dev, licencia ISC) con un script: no editar a mano los trazos.",
   "// Cada ícono: clave que se guarda en categorias.icono, nombre para mostrar, palabras para",
   "// buscarlo y para adivinar el ícono de una categoría por su nombre.","",
   "export interface IconoDeCategoria {\n  clave: string;\n  nombre: string;\n  palabras: string[];\n  trazo: string[];\n}","",
   "export const BIBLIOTECA_ICONOS: IconoDeCategoria[] = ["]
for c,e,p,ds in items:
    s.append(f"  {{ clave: {json.dumps(c)}, nombre: {json.dumps(e,ensure_ascii=False)}, palabras: {json.dumps(p.split(),ensure_ascii=False)}, trazo: {json.dumps(ds)} }},")
s.append("];\n")
out.write_text("\n".join(s)); print(len(items))
