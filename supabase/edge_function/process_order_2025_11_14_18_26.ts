import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, X-Client-Info, apikey, Content-Type, X-Application-Name',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { 
      productType, 
      shirtModel, 
      size, 
      isPersonalized, 
      artFileUrl, 
      fullSublimation, 
      totalPrice, 
      paymentMethod,
      orderSpecifications 
    } = await req.json()

    // Get user from JWT
    const authHeader = req.headers.get('Authorization')!
    const token = authHeader.replace('Bearer ', '')
    const { data: { user } } = await supabaseClient.auth.getUser(token)

    if (!user) {
      throw new Error('Usuário não autenticado')
    }

    // Create order in database
    const { data: order, error } = await supabaseClient
      .from('orders_2025_11_14_18_26')
      .insert({
        user_id: user.id,
        product_type: productType,
        shirt_model: shirtModel,
        size: size,
        is_personalized: isPersonalized,
        art_file_url: artFileUrl,
        full_sublimation: fullSublimation,
        total_price: totalPrice,
        payment_method: paymentMethod,
        order_specifications: orderSpecifications
      })
      .select()
      .single()

    if (error) {
      throw error
    }

    // Generate WhatsApp message with order specifications
    let whatsappMessage = `🦊 *NOVO PEDIDO - FOX PERSONALIZADOS*\n\n`
    whatsappMessage += `📋 *Detalhes do Pedido:*\n`
    whatsappMessage += `• Produto: ${productType.toUpperCase()}\n`
    whatsappMessage += `• Preço: R$ ${totalPrice.toFixed(2)}\n`
    
    if (productType === 'camiseta') {
      whatsappMessage += `• Modelo: ${shirtModel}\n`
      whatsappMessage += `• Tamanho: ${size}\n`
      whatsappMessage += `• Sublimação Total: ${fullSublimation ? 'Sim' : 'Não'}\n`
    }
    
    whatsappMessage += `• Personalizada: ${isPersonalized ? 'Sim' : 'Não'}\n`
    
    if (isPersonalized && artFileUrl) {
      whatsappMessage += `• Arte anexada: Sim\n`
    }
    
    whatsappMessage += `• Forma de Pagamento: ${paymentMethod.toUpperCase()}\n`
    whatsappMessage += `• ID do Pedido: ${order.id}\n\n`
    whatsappMessage += `👤 *Cliente:* ${user.email}\n\n`
    whatsappMessage += `✅ Pedido processado com sucesso!`

    // Encode message for WhatsApp URL
    const encodedMessage = encodeURIComponent(whatsappMessage)
    const whatsappUrl = `https://wa.me/5521991441264?text=${encodedMessage}`

    return new Response(
      JSON.stringify({ 
        success: true, 
        orderId: order.id,
        whatsappUrl: whatsappUrl,
        message: 'Pedido processado com sucesso!' 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error) {
    console.error('Error processing order:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    )
  }
})