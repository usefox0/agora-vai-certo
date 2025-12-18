import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { User } from '@supabase/supabase-js';

interface CheckoutProps {
  user: User;
  onBack: () => void;
}

export function Checkout({ user, onBack }: CheckoutProps) {
  const [productType, setProductType] = useState('');
  const [shirtModel, setShirtModel] = useState('');
  const [size, setSize] = useState('');
  const [isPersonalized, setIsPersonalized] = useState(false);
  const [artFile, setArtFile] = useState<File | null>(null);
  const [fullSublimation, setFullSublimation] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const getPrice = () => {
    switch (productType) {
      case 'camiseta':
        return 50.00;
      case 'ecobag':
        return 35.00;
      case 'caneca':
        return 25.00;
      default:
        return 0;
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setArtFile(file);
    }
  };

  const processOrder = async () => {
    if (!productType || !paymentMethod) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive",
      });
      return;
    }

    if (productType === 'camiseta' && (!shirtModel || !size)) {
      toast({
        title: "Campos obrigatórios",
        description: "Para camisetas, selecione o modelo e tamanho",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      let artFileUrl = null;

      // Upload art file if provided
      if (artFile) {
        const fileExt = artFile.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('art-files')
          .upload(fileName, artFile);

        if (uploadError) {
          throw uploadError;
        }

        const { data: { publicUrl } } = supabase.storage
          .from('art-files')
          .getPublicUrl(fileName);

        artFileUrl = publicUrl;
      }

      // Process order through edge function
      const { data, error } = await supabase.functions.invoke('process_order_2025_11_14_18_26', {
        body: {
          productType,
          shirtModel,
          size,
          isPersonalized,
          artFileUrl,
          fullSublimation,
          totalPrice: getPrice(),
          paymentMethod,
          orderSpecifications: {
            productType,
            shirtModel,
            size,
            isPersonalized,
            fullSublimation,
            paymentMethod
          }
        }
      });

      if (error) throw error;

      if (data.success) {
        toast({
          title: "Pedido processado!",
          description: "Redirecionando para o WhatsApp...",
        });

        // Redirect to WhatsApp
        setTimeout(() => {
          window.open(data.whatsappUrl, '_blank');
        }, 1500);
      }

    } catch (error: any) {
      toast({
        title: "Erro ao processar pedido",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePixPayment = () => {
    toast({
      title: "PIX - FOX PERSONALIZADOS",
      description: "Email: usefox0@gmail.com",
    });
    processOrder();
  };

  const handleBoletoPayment = () => {
    toast({
      title: "Boleto gerado",
      description: "Boleto será enviado por email",
    });
    processOrder();
  };

  const handleCardPayment = () => {
    toast({
      title: "Pagamento no cartão",
      description: "Processando pagamento...",
    });
    processOrder();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white p-4">
      <div className="max-w-2xl mx-auto">
        <Button 
          variant="outline" 
          onClick={onBack}
          className="mb-6"
        >
          ← Voltar
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-orange-500">
              🦊 Finalizar Pedido
            </CardTitle>
            <CardDescription>
              Configure seu produto personalizado
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Tipo de Produto */}
            <div className="space-y-2">
              <Label>Tipo de Produto *</Label>
              <Select value={productType} onValueChange={setProductType}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o produto" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="camiseta">Camiseta - R$ 50,00</SelectItem>
                  <SelectItem value="ecobag">Ecobag - R$ 35,00</SelectItem>
                  <SelectItem value="caneca">Caneca - R$ 25,00</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Configurações específicas para camiseta */}
            {productType === 'camiseta' && (
              <>
                <div className="space-y-2">
                  <Label>Modelo da Camiseta *</Label>
                  <Select value={shirtModel} onValueChange={setShirtModel}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o modelo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="oversize">Oversize</SelectItem>
                      <SelectItem value="babylok">Baby Look</SelectItem>
                      <SelectItem value="algodao">100% Algodão</SelectItem>
                      <SelectItem value="poliester">Poliéster</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Tamanho *</Label>
                  <Select value={size} onValueChange={setSize}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o tamanho" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="P">P</SelectItem>
                      <SelectItem value="M">M</SelectItem>
                      <SelectItem value="G">G</SelectItem>
                      <SelectItem value="GG">GG</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="sublimation" 
                    checked={fullSublimation}
                    onCheckedChange={(checked) => setFullSublimation(checked as boolean)}
                  />
                  <Label htmlFor="sublimation">Sublimação Total</Label>
                </div>
              </>
            )}

            {/* Personalização */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="personalized" 
                  checked={isPersonalized}
                  onCheckedChange={(checked) => setIsPersonalized(checked as boolean)}
                />
                <Label htmlFor="personalized">Produto Personalizado</Label>
              </div>

              {isPersonalized && (
                <div className="space-y-2">
                  <Label htmlFor="artFile">Anexar Arte</Label>
                  <Input
                    id="artFile"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileUpload}
                  />
                  <p className="text-sm text-muted-foreground">
                    Formatos aceitos: JPG, PNG, PDF
                  </p>
                </div>
              )}
            </div>

            {/* Resumo do Pedido */}
            {productType && (
              <Card className="bg-orange-50">
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-2">Resumo do Pedido</h3>
                  <div className="space-y-1 text-sm">
                    <p><strong>Produto:</strong> {productType.charAt(0).toUpperCase() + productType.slice(1)}</p>
                    {shirtModel && <p><strong>Modelo:</strong> {shirtModel}</p>}
                    {size && <p><strong>Tamanho:</strong> {size}</p>}
                    <p><strong>Personalizado:</strong> {isPersonalized ? 'Sim' : 'Não'}</p>
                    {productType === 'camiseta' && <p><strong>Sublimação Total:</strong> {fullSublimation ? 'Sim' : 'Não'}</p>}
                    <p className="text-lg font-bold text-orange-600">
                      <strong>Total: R$ {getPrice().toFixed(2)}</strong>
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Formas de Pagamento */}
            <div className="space-y-4">
              <Label className="text-lg font-semibold">Forma de Pagamento</Label>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  variant={paymentMethod === 'pix' ? 'default' : 'outline'}
                  className="h-20 flex-col"
                  onClick={() => setPaymentMethod('pix')}
                >
                  <span className="text-2xl mb-1">📱</span>
                  PIX
                </Button>
                
                <Button
                  variant={paymentMethod === 'boleto' ? 'default' : 'outline'}
                  className="h-20 flex-col"
                  onClick={() => setPaymentMethod('boleto')}
                >
                  <span className="text-2xl mb-1">🧾</span>
                  Boleto
                </Button>
                
                <Button
                  variant={paymentMethod === 'cartao' ? 'default' : 'outline'}
                  className="h-20 flex-col"
                  onClick={() => setPaymentMethod('cartao')}
                >
                  <span className="text-2xl mb-1">💳</span>
                  Cartão
                </Button>
              </div>
            </div>

            {/* Botão de Finalizar */}
            <div className="pt-6">
              {paymentMethod === 'pix' && (
                <Button 
                  onClick={handlePixPayment}
                  className="w-full bg-orange-500 hover:bg-orange-600 h-12"
                  disabled={loading}
                >
                  {loading ? 'Processando...' : 'Pagar com PIX'}
                </Button>
              )}
              
              {paymentMethod === 'boleto' && (
                <Button 
                  onClick={handleBoletoPayment}
                  className="w-full bg-orange-500 hover:bg-orange-600 h-12"
                  disabled={loading}
                >
                  {loading ? 'Processando...' : 'Gerar Boleto'}
                </Button>
              )}
              
              {paymentMethod === 'cartao' && (
                <Button 
                  onClick={handleCardPayment}
                  className="w-full bg-orange-500 hover:bg-orange-600 h-12"
                  disabled={loading}
                >
                  {loading ? 'Processando...' : 'Pagar com Cartão'}
                </Button>
              )}
            </div>

            {/* Suporte */}
            <div className="text-center pt-4 border-t">
              <p className="text-sm text-muted-foreground mb-2">
                Precisa de ajuda?
              </p>
              <Button 
                variant="outline" 
                onClick={() => window.open('https://wa.me/5521991441264', '_blank')}
              >
                💬 Falar no WhatsApp
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}