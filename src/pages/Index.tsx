import { useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Auth } from '@/components/Auth';
import { Checkout } from '@/components/Checkout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

const Index = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCheckout, setShowCheckout] = useState(false);
  const [artFile, setArtFile] = useState<File | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Check initial auth state
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
  }, []);

  const handleAuthChange = (user: User | null) => {
    setUser(user);
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setShowCheckout(false);
    toast({
      title: "Logout realizado",
      description: "Até logo!",
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setArtFile(file);
      toast({
        title: "Arte enviada!",
        description: "Redirecionando para o WhatsApp...",
      });
      
      setTimeout(() => {
        const message = `🦊 Olá! Gostaria de personalizar um produto com a arte que acabei de enviar: ${file.name}`;
        window.open(`https://wa.me/5521991441264?text=${encodeURIComponent(message)}`, '_blank');
      }, 1500);
    }
  };

  const openWhatsApp = (message: string) => {
    window.open(`https://wa.me/5521991441264?text=${encodeURIComponent(message)}`, '_blank');
  };

  const openInstagram = () => {
    window.open('https://instagram.com', '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p>Carregando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth onAuthChange={handleAuthChange} />;
  }

  if (showCheckout) {
    return <Checkout user={user} onBack={() => setShowCheckout(false)} />;
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <img 
                src="./images/fox certo.jpeg" 
                alt="FOX Logo" 
                className="h-10 w-10 rounded-full object-cover"
              />
              <h1 className="text-2xl font-bold text-orange-500">FOX PERSONALIZADOS</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Olá, {user.email}</span>
              <Button variant="outline" onClick={handleLogout}>
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="fox-hero-gradient text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-5xl font-bold mb-6">
            Transformamos suas ideias em produtos únicos!
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Camisetas, ecobags e canecas personalizadas com a qualidade FOX
          </p>
          <Button 
            size="lg" 
            className="bg-white text-orange-500 hover:bg-gray-100 text-lg px-8 py-4 h-auto"
            onClick={() => setShowCheckout(true)}
          >
            🛒 Fazer meu pedido agora
          </Button>
        </div>
      </section>

      {/* Envie Sua Arte / Peça Sua Arte */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              🎨 Envie Sua Arte / Peça Sua Arte
            </h3>
            <p className="text-lg text-gray-600">
              Não tem arte pronta? Sem problema! Nossa equipe cria sua arte do zero.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card className="product-card">
              <CardHeader>
                <CardTitle className="text-xl text-orange-500">📤 Enviar Minha Arte</CardTitle>
                <CardDescription>
                  Já tem sua arte pronta? Envie aqui!
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Label htmlFor="artUpload">Selecione seu arquivo</Label>
                  <Input
                    id="artUpload"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileUpload}
                  />
                  <p className="text-sm text-gray-500">
                    Formatos: JPG, PNG, PDF
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="product-card">
              <CardHeader>
                <CardTitle className="text-xl text-orange-500">✨ Criar Minha Arte</CardTitle>
                <CardDescription>
                  Nossa equipe cria sua arte personalizada
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  className="w-full bg-orange-500 hover:bg-orange-600"
                  onClick={() => openWhatsApp('🦊 Olá! Gostaria que vocês criassem uma arte personalizada para mim.')}
                >
                  💬 Solicitar Criação
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Produtos da Loja */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              🛒 Nossos Produtos
            </h3>
            <p className="text-lg text-gray-600">
              Produtos de alta qualidade com personalização exclusiva
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Camisetas */}
            <Card className="product-card">
              <div className="aspect-square overflow-hidden rounded-t-lg">
                <img 
                  src="./images/mockup enfermagem preto personalizado v2.png" 
                  alt="Camiseta Personalizada" 
                  className="w-full h-full object-cover"
                />
              </div>
              <CardHeader>
                <CardTitle className="text-xl text-orange-500">👕 Camisetas Personalizadas</CardTitle>
                <CardDescription>
                  100% algodão, diversos modelos e tamanhos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center mb-4">
                  <Badge variant="secondary" className="text-lg font-bold">
                    R$ 50,00
                  </Badge>
                </div>
                <Button 
                  className="w-full bg-orange-500 hover:bg-orange-600"
                  onClick={() => openWhatsApp('🦊 Olá! Gostaria de personalizar uma camiseta.')}
                >
                  💬 Personalizar pelo WhatsApp
                </Button>
              </CardContent>
            </Card>

            {/* Ecobags */}
            <Card className="product-card">
              <div className="aspect-square overflow-hidden rounded-t-lg">
                <img 
                  src="./images/WhatsApp Image 2025-11-14 at 12.54.05.jpeg" 
                  alt="Ecobag Personalizada" 
                  className="w-full h-full object-cover"
                />
              </div>
              <CardHeader>
                <CardTitle className="text-xl text-orange-500">🛍️ Ecobags Personalizadas</CardTitle>
                <CardDescription>
                  Sustentáveis e resistentes, perfeitas para o dia a dia
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center mb-4">
                  <Badge variant="secondary" className="text-lg font-bold">
                    R$ 35,00
                  </Badge>
                </div>
                <Button 
                  className="w-full bg-orange-500 hover:bg-orange-600"
                  onClick={() => openWhatsApp('🦊 Olá! Gostaria de personalizar uma ecobag.')}
                >
                  💬 Personalizar pelo WhatsApp
                </Button>
              </CardContent>
            </Card>

            {/* Canecas */}
            <Card className="product-card">
              <div className="aspect-square overflow-hidden rounded-t-lg bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center">
                <span className="text-6xl">☕</span>
              </div>
              <CardHeader>
                <CardTitle className="text-xl text-orange-500">☕ Canecas Personalizadas</CardTitle>
                <CardDescription>
                  Porcelana de alta qualidade com impressão duradoura
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center mb-4">
                  <Badge variant="secondary" className="text-lg font-bold">
                    R$ 25,00
                  </Badge>
                </div>
                <Button 
                  className="w-full bg-orange-500 hover:bg-orange-600"
                  onClick={() => openWhatsApp('🦊 Olá! Gostaria de personalizar uma caneca.')}
                >
                  💬 Personalizar pelo WhatsApp
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Como Funciona */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              📦 Como Funciona?
            </h3>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-orange-500 text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h4 className="text-xl font-semibold mb-2">Escolha seu produto</h4>
              <p className="text-gray-600">
                Selecione entre camisetas, ecobags ou canecas
              </p>
            </div>

            <div className="text-center">
              <div className="bg-orange-500 text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h4 className="text-xl font-semibold mb-2">Envie sua arte ou peça para criarmos</h4>
              <p className="text-gray-600">
                Envie sua arte pronta ou solicite nossa criação
              </p>
            </div>

            <div className="text-center">
              <div className="bg-orange-500 text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h4 className="text-xl font-semibold mb-2">Aprovamos junto e personalizamos</h4>
              <p className="text-gray-600">
                Aprovamos o design e criamos do jeitinho que você imaginou
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contato - Redes Sociais */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-3xl font-bold text-gray-900 mb-8">
            📲 Fale Conosco
          </h3>
          
          <div className="flex justify-center space-x-6">
            <Button
              size="lg"
              className="bg-green-500 hover:bg-green-600 text-white rounded-full w-16 h-16 p-0"
              onClick={() => openWhatsApp('🦊 Olá! Gostaria de saber mais sobre os produtos da FOX PERSONALIZADOS.')}
            >
              <span className="text-2xl">💬</span>
            </Button>
            
            <Button
              size="lg"
              className="bg-pink-500 hover:bg-pink-600 text-white rounded-full w-16 h-16 p-0"
              onClick={openInstagram}
            >
              <span className="text-2xl">📷</span>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <img 
                src="./images/fox certo.jpeg" 
                alt="FOX Logo" 
                className="h-8 w-8 rounded-full object-cover"
              />
              <h4 className="text-2xl font-bold text-orange-500">FOX PERSONALIZADOS</h4>
            </div>
            
            <p className="text-gray-400 mb-6">
              Produzimos com carinho, qualidade e agilidade.
            </p>
            
            <div className="flex justify-center space-x-6 mb-6">
              <Button
                variant="ghost"
                className="text-green-400 hover:text-green-300"
                onClick={() => openWhatsApp('🦊 Olá! Gostaria de saber mais sobre os produtos da FOX PERSONALIZADOS.')}
              >
                💬 WhatsApp
              </Button>
              
              <Button
                variant="ghost"
                className="text-pink-400 hover:text-pink-300"
                onClick={openInstagram}
              >
                📷 Instagram
              </Button>
            </div>
            
            <p className="text-sm text-gray-500">
              © 2024 FOX PERSONALIZADOS. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>

      {/* WhatsApp Float Button */}
      <Button
        className="whatsapp-float bg-green-500 hover:bg-green-600 text-white rounded-full w-14 h-14 p-0 shadow-lg"
        onClick={() => openWhatsApp('🦊 Olá! Preciso de ajuda com meu pedido.')}
      >
        <span className="text-2xl">💬</span>
      </Button>
    </div>
  );
};

export default Index;
