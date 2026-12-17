# Arma las plantillas de notificaciones de Shopify (Liquid) a partir de piezas comunes.
F="font-family:'Poppins', Arial, Helvetica, sans-serif;"
S="font-family:'Alike', Georgia, 'Times New Roman', serif;"
LOGO="https://susurrosenrelieve.com/cdn/shop/files/logo-susurros-en-relieve.png"
PLAZO="{% assign plazo_total = 'entre 10 y 14 días hábiles' %}"
def cab(titulo, pre):
    return f'''<!DOCTYPE html>
<html lang="es" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>{titulo}</title>
<link href="https://fonts.googleapis.com/css2?family=Alike&family=Poppins:wght@400;600&display=swap" rel="stylesheet">
<style>
  body {{ margin: 0; padding: 0; }}
  table {{ border-collapse: collapse; }}
  img {{ border: 0; }}
  a {{ color: #366251; }}
  @media only screen and (max-width: 620px) {{
    .sr-pad {{ padding-left: 20px !important; padding-right: 20px !important; }}
    .sr-h1 {{ font-size: 24px !important; line-height: 31px !important; }}
    .sr-btn a {{ display: block !important; }}
  }}
</style>
</head>
<body style="margin:0; padding:0; background-color:#F3F1EC;">
{PLAZO}
<div style="display:none; max-height:0; overflow:hidden; mso-hide:all; font-size:1px; line-height:1px; color:#F3F1EC;">{pre}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F3F1EC;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px; background-color:#FFFFFF; border:1px solid #E5E1D8;">
  <tr><td style="height:6px; line-height:6px; font-size:6px; background-color:#366251;">&nbsp;</td></tr>
  <tr><td align="center" style="padding:22px 32px 18px; background-color:#FEFDF8; border-bottom:1px solid #E5E1D8;" class="sr-pad">
    <a href="{{{{ shop.url }}}}" style="text-decoration:none; color:#16423C;">
      <img src="{LOGO}" width="210" alt="Susurros en Relieve · Sellos personalizados para libros" style="display:inline-block; width:210px; max-width:70%; height:auto; {S} font-size:26px; line-height:32px; color:#16423C;">
    </a>
  </td></tr>
'''
def titular(h1, sub):
    return f'''  <tr><td style="padding:32px 32px 8px;" class="sr-pad">
    <h1 class="sr-h1" style="margin:0; {S} font-size:28px; line-height:36px; font-weight:400; color:#121212;">{h1}</h1>
    <p style="margin:12px 0 0; {F} font-size:15px; line-height:24px; color:#575757;">{sub}</p>
  </td></tr>
'''
def boton(url, texto):
    return f'''  <tr><td align="center" style="padding:24px 32px 8px;" class="sr-pad sr-btn">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="#366251" style="border-radius:6px;">
      <a href="{url}" target="_blank" style="display:inline-block; padding:15px 32px; {F} font-size:16px; line-height:20px; font-weight:600; color:#FFFFFF; text-decoration:none; border-radius:6px;">{texto}</a>
    </td></tr></table>
  </td></tr>
'''
def items(lista="line_items", precios=True, titulo="TU PEDIDO"):
    precio = f'''<td valign="top" align="right" style="padding:14px 0; border-bottom:1px solid #EEEBE4; white-space:nowrap; {F} font-size:14px; line-height:22px; color:#121212;">{{{{ line.final_line_price | money }}}}</td>''' if precios else ''
    return f'''  <tr><td style="padding:24px 32px 8px;" class="sr-pad">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="{F}">
      <tr><td colspan="3" style="padding:0 0 10px; font-size:13px; line-height:18px; font-weight:600; letter-spacing:1px; color:#4D4D4D; border-bottom:1px solid #E5E1D8;">{titulo}</td></tr>
      {{% for line in {lista} %}}
      {{% assign diseno = line.properties['Diseño'] %}}
      <tr>
        <td valign="top" width="76" style="padding:14px 12px 14px 0; border-bottom:1px solid #EEEBE4;">
          {{% if diseno != blank %}}<img src="https://sellos-susurros.pages.dev/miniaturas/{{{{ diseno }}}}.png" width="64" height="64" alt="Diseño {{{{ diseno }}}}" style="display:block; width:64px; height:64px; border:1px solid #E5E1D8; border-radius:32px; background-color:#FEFDF8;">{{% elsif line.image %}}<img src="{{{{ line | img_url: 'compact_cropped' }}}}" width="64" height="64" alt="" style="display:block; width:64px; height:64px; border:1px solid #E5E1D8; border-radius:6px;">{{% endif %}}
        </td>
        <td valign="top" style="padding:14px 12px 14px 0; border-bottom:1px solid #EEEBE4;">
          <span style="font-size:15px; line-height:22px; font-weight:600; color:#121212;">{{{{ line.product.title | default: line.title }}}}</span>{{% if line.quantity > 1 %}}<span style="font-size:14px; line-height:22px; color:#575757;"> × {{{{ line.quantity }}}}</span>{{% endif %}}
          {{% if line.variant.title != blank and line.variant.title != 'Default Title' %}}<br><span style="font-size:13px; line-height:20px; color:#575757;">{{{{ line.variant.title }}}}</span>{{% endif %}}
          {{% for p in line.properties %}}{{% assign k = p.first %}}{{% assign inicial = k | slice: 0 %}}{{% if p.last != blank and inicial != '_' %}}<br><span style="font-size:13px; line-height:20px; color:#575757;">{{{{ k }}}}: <strong style="color:#242424; font-weight:600;">{{{{ p.last }}}}</strong></span>{{% endif %}}{{% endfor %}}
        </td>
        {precio}
      </tr>
      {{% endfor %}}
'''
TOTALES='''      {% for d in discount_applications %}
      <tr><td colspan="2" style="padding:10px 12px 0 0; font-size:14px; line-height:22px; color:#575757;">Descuento{% if d.title != blank %} ({{ d.title }}){% endif %}</td>
        <td align="right" style="padding:10px 0 0; white-space:nowrap; font-size:14px; line-height:22px; color:#121212;">-{{ d.total_allocated_amount | money }}</td></tr>
      {% endfor %}
      <tr><td colspan="2" style="padding:10px 12px 0 0; font-size:14px; line-height:22px; color:#575757;">Envío</td>
        <td align="right" style="padding:10px 0 0; white-space:nowrap; font-size:14px; line-height:22px; color:#121212;">{% if shipping_price == 0 %}Gratis{% else %}{{ shipping_price | money }}{% endif %}</td></tr>
      <tr><td colspan="2" style="padding:14px 12px 0 0; border-top:1px solid #E5E1D8; font-size:16px; line-height:24px; font-weight:600; color:#121212;">Total</td>
        <td align="right" style="padding:14px 0 0; border-top:1px solid #E5E1D8; white-space:nowrap; font-size:16px; line-height:24px; font-weight:600; color:#121212;">{{ total_price | money }}</td></tr>
'''
FIN_TABLA='''    </table>
  </td></tr>
'''
DIRECCION=f'''  {{% if requires_shipping and shipping_address %}}
  <tr><td style="padding:20px 32px 0;" class="sr-pad">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F6F6F7;">
      <tr><td style="padding:16px 18px; {F} font-size:14px; line-height:22px; color:#242424;">
        <strong style="color:#121212;">Lo enviamos a</strong><br>
        {{{{ shipping_address.name }}}}<br>
        {{{{ shipping_address.address1 }}}}{{% if shipping_address.address2 != blank %}}, {{{{ shipping_address.address2 }}}}{{% endif %}}<br>
        {{{{ shipping_address.city }}}} ({{{{ shipping_address.zip }}}}), {{{{ shipping_address.province }}}}
      </td></tr>
    </table>
  </td></tr>
  {{% endif %}}
'''
def paso(n, html, ultimo=False):
    pb = '0' if ultimo else '16px'
    return f'''      <tr>
        <td valign="top" width="40" style="padding:0 12px {pb} 0;"><div style="width:28px; height:28px; line-height:28px; border-radius:14px; background-color:#366251; color:#FFFFFF; font-size:14px; font-weight:600; text-align:center;">{n}</div></td>
        <td valign="top" style="padding:3px 0 {pb}; font-size:15px; line-height:24px; color:#242424;">{html}</td>
      </tr>
'''
def pasos(titulo, filas):
    return f'''  <tr><td style="padding:32px 32px 8px;" class="sr-pad">
    <p style="margin:0 0 16px; {F} font-size:17px; line-height:24px; font-weight:600; color:#121212;">{titulo}</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="{F}">
{filas}    </table>
  </td></tr>
'''
def parrafo(html, pad="16px 32px 0"):
    return f'''  <tr><td style="padding:{pad};" class="sr-pad"><p style="margin:0; {F} font-size:15px; line-height:24px; color:#242424;">{html}</p></td></tr>
'''
def pie(nota):
    return f'''  <tr><td style="padding:28px 32px 32px;" class="sr-pad">
    <p style="margin:0; {F} font-size:14px; line-height:22px; color:#575757;">¿Tenés alguna duda? Respondé este mail o escribinos a <a href="mailto:{{{{ shop.email }}}}" style="color:#366251; font-weight:600;">{{{{ shop.email }}}}</a>.</p>
    <p style="margin:16px 0 0; {F} font-size:14px; line-height:22px; color:#242424;">Saludos,<br>{{{{ shop.name }}}}</p>
  </td></tr>
  <tr><td style="padding:16px 32px; background-color:#FEFDF8; border-top:1px solid #E5E1D8;" class="sr-pad">
    <p style="margin:0; {F} font-size:12px; line-height:18px; color:#575757;">{nota}</p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>
'''
T={}
# 1. Confirmación de pedido
T['01-confirmacion-pedido']=('{% if pendiente %}Recibimos tu pedido {{ name }}: falta el pago{% else %}Recibimos tu pedido {{ name }}{% endif %}',
 '''{% assign pendiente = false %}{% if financial_status == 'pending' or financial_status == 'unpaid' %}{% assign pendiente = true %}{% endif %}
'''+cab('Pedido {{ name }}','{% if pendiente %}Te faltan los datos para transferir: están en el botón.{% else %}Pedido {{ name }} confirmado. Te contamos cómo sigue.{% endif %}')
 +'''  {% if pendiente %}
'''+titular('Tu pedido está reservado. Falta la transferencia.','Pedido <strong style="color:#121212;">{{ name }}</strong> · Total a transferir: <strong style="color:#121212;">{{ total_price | money }}</strong>')
 +parrafo('En el botón están los datos para transferir (alias y monto exactos de este pedido). Cuando el pago se acredita, tu sello entra a fabricación. No hace falta que mandes el comprobante.')
 +boton('{{ order_status_url }}','Ver los datos para transferir')
 +'''  {% else %}
'''+titular('¡Gracias! Ya estamos con tu sello.','Pedido <strong style="color:#121212;">{{ name }}</strong> · Pago confirmado')
 +'''  {% endif %}
'''+items()+TOTALES+FIN_TABLA+DIRECCION
 +pasos('Lo que sigue', paso(1,'<strong style="color:#121212;">Fabricación.</strong> Hacemos tu sello con el diseño y el nombre que elegiste. Revisá que estén bien escritos arriba: si hay un error, respondé este mail hoy.')
   +paso(2,'<strong style="color:#121212;">Envío.</strong> Cuando lo despachamos te llega otro mail con el código de seguimiento.')
   +paso(3,'<strong style="color:#121212;">Entrega.</strong> Lo recibís {{ plazo_total }} después de tu compra, contando fabricación y envío.',True))
 +'''  {% unless pendiente %}
'''+boton('{{ order_status_url }}','Ver el estado de mi pedido')+'''  {% endunless %}
'''+pie('Recibís este mail porque hiciste una compra en susurrosenrelieve.com. Si no fuiste vos, avisanos respondiendo este mensaje.'))
# 2. Confirmación de envío
T['02-confirmacion-envio']=('Tu pedido {{ name }} ya está en camino',
 cab('Pedido {{ name }} en camino','Salió tu pedido. Acá está el código para seguirlo.')
 +titular('Salió tu pedido.','Pedido <strong style="color:#121212;">{{ name }}</strong> · despachado{% if fulfillment.tracking_company != blank %} por {{ fulfillment.tracking_company }}{% endif %}')
 +'''  {% if fulfillment.tracking_numbers.size > 0 %}
  <tr><td style="padding:20px 32px 0;" class="sr-pad">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F6F6F7;">
      <tr><td style="padding:16px 18px; '''+F+''' font-size:14px; line-height:22px; color:#242424;">
        <strong style="color:#121212;">Código de seguimiento</strong><br>
        <span style="font-size:18px; line-height:28px; font-weight:600; color:#121212; letter-spacing:1px;">{{ fulfillment.tracking_numbers | join: ', ' }}</span>
      </td></tr>
    </table>
  </td></tr>
'''+boton("{{ fulfillment.tracking_urls.first | default: order_status_url }}",'Seguir mi envío')+'''  {% else %}
'''+boton('{{ order_status_url }}','Ver el estado de mi pedido')+'''  {% endif %}
'''+parrafo('El correo suele tardar unos días hábiles. El seguimiento puede demorar hasta 24 horas en mostrar el primer movimiento.','20px 32px 0')
 +items('fulfillment.fulfillment_line_items', precios=False, titulo='LO QUE VA EN EL PAQUETE').replace('{% for line in fulfillment.fulfillment_line_items %}','{% for fli in fulfillment.fulfillment_line_items %}{% assign line = fli.line_item %}')+FIN_TABLA+DIRECCION
 +pasos('Cuando lo recibas', paso(1,'Probalo primero en una hoja borrador, con presión moderada.')+paso(2,'Si algo no llegó como esperabas, respondé este mail con una foto y lo resolvemos.',True))
 +pie('Recibís este mail porque hiciste una compra en susurrosenrelieve.com.'))
# 3. Pedido cancelado
T['03-pedido-cancelado']=('Pedido {{ name }} cancelado',
 cab('Pedido {{ name }} cancelado','Tu pedido fue cancelado. Te contamos qué pasa con el pago.')
 +titular('Cancelamos tu pedido.','Pedido <strong style="color:#121212;">{{ name }}</strong>')
 +parrafo('''{% if financial_status == 'refunded' %}Ya iniciamos la devolución del pago. Según el medio de pago, puede tardar unos días en verse reflejada.{% elsif financial_status == 'voided' or financial_status == 'pending' %}No se cobró nada: el pago no llegó a acreditarse.{% else %}Si hiciste un pago por este pedido, respondé este mail y lo revisamos.{% endif %}''')
 +items(titulo='LO QUE TENÍA EL PEDIDO')+FIN_TABLA
 +parrafo('Si fue un error o querés retomarlo, podés hacer un pedido nuevo cuando quieras: tu diseño sigue disponible.','20px 32px 0')
 +boton('{{ shop.url }}','Volver a la tienda')
 +pie('Recibís este mail porque tenías un pedido en susurrosenrelieve.com.'))
# 4. Pago abandonado: con el aspecto del carrito de la tienda
CARRITO = """  {% assign ahorro = 0 %}{% assign unidades = 0 %}
  {% for line in line_items %}{% assign unidades = unidades | plus: line.quantity %}{% if line.variant.compare_at_price > line.final_price %}{% assign dif = line.variant.compare_at_price | minus: line.final_price | times: line.quantity %}{% assign ahorro = ahorro | plus: dif %}{% endif %}{% endfor %}
  {% assign con_transferencia = total_price | times: 85 | divided_by: 100 %}
  {% capture enlace_transferencia %}{{ url }}{% if url contains '?' %}&{% else %}?{% endif %}discount=TRANSFERENCIA{% endcapture %}
  <tr><td style="padding:24px 32px 0;" class="sr-pad">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #E5E1D8; FF">
      <tr><td style="padding:16px 18px 12px; border-bottom:1px solid #E5E1D8; font-size:17px; line-height:24px; font-weight:600; color:#121212;">Carrito • {{ unidades }} {% if unidades == 1 %}artículo{% else %}artículos{% endif %}</td></tr>
      <tr><td style="padding:14px 18px 6px;">
        <p style="margin:0 0 8px; text-align:center; font-size:13px; line-height:18px; font-weight:600; color:#121212;">Desbloqueaste envío gratis + regalo</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="height:6px; line-height:6px; font-size:6px; background-color:#366251; border-radius:3px;">&nbsp;</td></tr></table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding-top:4px; font-size:11px; line-height:16px; color:#575757;">Envío gratis</td><td align="right" width="60" style="padding-top:4px; font-size:11px; line-height:16px; color:#575757;">Regalo</td></tr></table>
      </td></tr>
      {% for line in line_items %}
      {% assign diseno = line.properties['Diseño'] %}{% assign nombre_diseno = line.properties['_Nombre del diseño'] | default: diseno %}
      {% assign texto = line.properties['Nombre'] | default: line.properties['Iniciales'] %}
      <tr><td style="padding:14px 18px 4px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="FF">
          <tr>
            <td valign="top" width="68" style="padding:0 12px 0 0;">{% if diseno != blank %}<img src="https://sellos-susurros.pages.dev/miniaturas/{{ diseno }}.png" width="56" height="56" alt="" style="display:block; width:56px; height:56px; background-color:#F6F6F7;">{% elsif line.image %}<img src="{{ line | img_url: 'compact_cropped' }}" width="56" height="56" alt="" style="display:block; width:56px; height:56px;">{% endif %}</td>
            <td valign="top" style="font-size:13px; line-height:20px; color:#242424;">
              <span style="font-size:14px; line-height:20px; font-weight:600; color:#121212;">{{ line.product.title | default: line.title }}</span>
              {% if line.variant.title != blank and line.variant.title != 'Default Title' %}<br>{{ line.variant.title }}{% endif %}
              {% if nombre_diseno != blank %}<br>Diseño: {{ nombre_diseno }}{% if line.properties['Color'] != blank %} · Color: {{ line.properties['Color'] }}{% endif %}{% elsif line.properties['Color'] != blank %}<br>Color: {{ line.properties['Color'] }}{% endif %}
              {% if line.properties['Frase superior'] != blank %}<br>Frase: {{ line.properties['Frase superior'] }}{% endif %}
              {% if texto != blank %}<br>Texto: <strong style="color:#121212; font-weight:600;">{{ texto }}</strong>{% endif %}
              {% if line.quantity > 1 %}<br>Cantidad: {{ line.quantity }}{% endif %}
            </td>
            <td valign="top" align="right" style="white-space:nowrap; font-size:13px; line-height:20px; color:#242424;">
              {% if line.variant.compare_at_price > line.final_price %}<span style="color:#575757; text-decoration:line-through;">{{ line.variant.compare_at_price | times: line.quantity | money }}</span><br>{% endif %}
              <strong style="font-size:15px; color:#366251; font-weight:600;">{{ line.final_line_price | money }}</strong>
              {% if line.variant.compare_at_price > line.final_price %}<br><strong style="font-weight:600; color:#121212;">(Ahorrás {{ line.variant.compare_at_price | minus: line.final_price | times: line.quantity | money }})</strong>{% endif %}
            </td>
          </tr>
        </table>
      </td></tr>
      {% assign regalos = '' %}
      {% if line.product.type contains 'Embosador' or line.product.type contains 'embosador' %}
        {% if line.variant.title contains 'Pack' %}{% assign regalos = '100 stickers dorados · Estuche de viaje · Gift card' %}
        {% elsif line.variant.title contains 'Autor' %}{% assign regalos = '25 stickers dorados · Estuche de viaje' %}
        {% elsif line.product.handle == 'embosador-personalizado' %}{% assign regalos = 'Estuche de viaje' %}
        {% elsif line.variant.title contains 'clásico' %}{% assign regalos = '25 stickers dorados · Estuche de viaje' %}{% endif %}
      {% endif %}
      {% if regalos != '' %}
      <tr><td style="padding:6px 18px 4px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="FF"><tr>
          <td valign="middle" width="68" style="padding:0 12px 0 0;"><div style="width:56px; height:40px; line-height:40px; text-align:center; font-size:20px; background-color:#ECFDF5; border:1px solid #10B981; border-radius:4px;">🎁</div></td>
          <td valign="middle" style="font-size:12px; line-height:18px; color:#575757;"><strong style="font-size:14px; color:#121212; font-weight:600;">+ Regalos incluidos</strong><br>{{ regalos }}</td>
        </tr></table>
      </td></tr>
      {% endif %}
      {% endfor %}
      <tr><td style="padding:14px 18px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #E5E1D8; FF">
          {% if ahorro > 0 %}<tr><td style="padding:12px 0 0; font-size:15px; line-height:22px; font-weight:600; color:#366251;">Ahorrás</td><td align="right" style="padding:12px 0 0; font-size:15px; line-height:22px; font-weight:600; color:#366251;">-{{ ahorro | money }}</td></tr>{% endif %}
        </table>
      </td></tr>
      <tr><td style="padding:12px 18px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#1F4A3E" style="border-radius:6px;">
          <a href="{{ enlace_transferencia }}" target="_blank" style="display:block; padding:15px 18px; text-decoration:none; color:#FFFFFF; FF">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="FF font-size:13px; line-height:20px; font-weight:600; letter-spacing:.5px; color:#FFFFFF;">⇄&nbsp; TRANSFERENCIA 15% OFF</td><td align="right" style="FF font-size:17px; line-height:20px; font-weight:600; color:#FFFFFF;">{{ con_transferencia | money }}</td></tr></table>
          </a>
        </td></tr></table>
      </td></tr>
      <tr><td style="padding:8px 18px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#366251" style="border-radius:6px;">
          <a href="{{ url }}" target="_blank" style="display:block; padding:15px 18px; text-decoration:none; color:#FFFFFF; FF">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="FF font-size:16px; line-height:20px; font-weight:600; color:#FFFFFF;">Finalizar compra</td><td align="right" style="FF font-size:17px; line-height:20px; font-weight:600; color:#FFFFFF;">{{ total_price | money }}</td></tr></table>
          </a>
        </td></tr></table>
      </td></tr>
      <tr><td align="center" style="padding:12px 18px 16px; font-size:12px; line-height:18px; color:#575757;">Envío gratis · Devolución en 90 días · 3 cuotas sin interés desde $80.000</td></tr>
    </table>
  </td></tr>
"""
import re as _re
CARRITO=_re.sub(r'(?<![A-Za-z])FF(?![A-Za-z])', lambda m: F, CARRITO)
T['04-pago-abandonado']=('Tu sello quedó a medio hacer',
 cab('Tu sello quedó a medio hacer','Guardamos tu carrito con el diseño que elegiste. Podés terminar la compra en un minuto.')
 +titular('Tu sello quedó a medio hacer.','{% if billing_address.first_name != blank %}Hola {{ billing_address.first_name }}. {% elsif shipping_address.first_name != blank %}Hola {{ shipping_address.first_name }}. {% endif %}Guardamos tu carrito tal como lo dejaste, para que no tengas que armarlo de nuevo.')
 +CARRITO
 +pie('Recibís este mail porque empezaste una compra en susurrosenrelieve.com y dejaste tu correo. Si ya compraste, no hace falta que hagas nada.'))
import os
os.makedirs('plantillas',exist_ok=True)
for k,(asunto,html) in T.items():
    open(f'plantillas/{k}.liquid','w').write(html); open(f'plantillas/{k}.asunto.txt','w').write(asunto+'\n')
print({k:len(v[1]) for k,v in T.items()})
