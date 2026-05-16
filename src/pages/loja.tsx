import { useStore } from "@nanostores/react";
import type { NextPage } from "next";
import Head from "next/head";
import { useState } from "react";
import { perfumes, type Perfume } from "../data/perfumes";
import {
  addToCart,
  cartCount,
  cartItems,
  cartOpen,
  cartTotal,
  clearCart,
  removeFromCart,
  updateQuantity,
} from "../store/cart";

// ─── Standalone layout (sem sidebar do docs) ─────────────────────────────────
LojaPage.getLayout = (page: React.ReactNode) => page;

// ─── Tipos ────────────────────────────────────────────────────────────────────
type CheckoutForm = {
  name: string;
  phone: string;
  address: string;
  notes: string;
};

// ─── Componente do card de perfume ───────────────────────────────────────────
function PerfumeCard({ perfume }: { perfume: Perfume }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [added, setAdded] = useState(false);

  const selected = perfume.sizes[selectedIdx];

  function handleAdd() {
    addToCart({
      id: perfume.id,
      name: perfume.name,
      brand: perfume.brand,
      size: String(selected.ml),
      price: selected.price,
    });
    cartOpen.set(true);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <div
      style={{
        background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
        border: "1px solid rgba(212,175,55,0.25)",
        borderRadius: 16,
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        transition: "transform 0.2s, border-color 0.2s",
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)";
        (e.currentTarget as HTMLElement).style.borderColor =
          "rgba(212,175,55,0.6)";
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
        (e.currentTarget as HTMLElement).style.borderColor =
          "rgba(212,175,55,0.25)";
      }}
    >
      <div style={{ fontSize: 48, textAlign: "center" }}>{perfume.emoji}</div>
      <div>
        <div style={{ color: "#d4af37", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", fontWeight: 600 }}>
          {perfume.brand}
        </div>
        <div style={{ color: "#fff", fontSize: 20, fontWeight: 700, marginTop: 2 }}>
          {perfume.name}
        </div>
        <div style={{ color: "#9ca3af", fontSize: 13, marginTop: 6, lineHeight: 1.5 }}>
          {perfume.description}
        </div>
        <div style={{ color: "#6b7280", fontSize: 12, marginTop: 8, fontStyle: "italic" }}>
          {perfume.notes}
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
        {perfume.sizes.map((s, i) => (
          <button
            key={s.ml}
            onClick={() => setSelectedIdx(i)}
            style={{
              padding: "6px 14px",
              borderRadius: 20,
              border: `1px solid ${selectedIdx === i ? "#d4af37" : "rgba(212,175,55,0.3)"}`,
              background: selectedIdx === i ? "rgba(212,175,55,0.15)" : "transparent",
              color: selectedIdx === i ? "#d4af37" : "#9ca3af",
              fontSize: 13,
              cursor: "pointer",
              fontWeight: selectedIdx === i ? 600 : 400,
              transition: "all 0.15s",
            }}
          >
            {s.ml}ml
          </button>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 4 }}>
        <span style={{ color: "#d4af37", fontSize: 22, fontWeight: 700 }}>
          R$ {selected.price.toFixed(2)}
        </span>
        <button
          onClick={handleAdd}
          style={{
            background: added ? "#22c55e" : "linear-gradient(135deg, #d4af37, #b8972e)",
            color: added ? "#fff" : "#1a1a2e",
            border: "none",
            borderRadius: 10,
            padding: "10px 20px",
            fontWeight: 700,
            fontSize: 14,
            cursor: "pointer",
            transition: "all 0.2s",
            whiteSpace: "nowrap",
          }}
        >
          {added ? "✓ Adicionado!" : "Adicionar"}
        </button>
      </div>
    </div>
  );
}

// ─── Carrinho lateral ─────────────────────────────────────────────────────────
function CartSidebar({ onCheckout }: { onCheckout: () => void }) {
  const isOpen = useStore(cartOpen);
  const items = useStore(cartItems);
  const total = useStore(cartTotal);

  return (
    <>
      {isOpen && (
        <div
          onClick={() => cartOpen.set(false)}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
            zIndex: 40, backdropFilter: "blur(2px)",
          }}
        />
      )}
      <div
        style={{
          position: "fixed", top: 0, right: 0, bottom: 0,
          width: "min(400px, 100vw)",
          background: "#0f0f1a",
          borderLeft: "1px solid rgba(212,175,55,0.2)",
          zIndex: 50,
          transform: isOpen ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.3s cubic-bezier(.4,0,.2,1)",
          display: "flex", flexDirection: "column",
        }}
      >
        <div style={{ padding: "20px 24px", borderBottom: "1px solid rgba(212,175,55,0.15)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ color: "#d4af37", fontWeight: 700, fontSize: 18 }}>🛒 Seu Pedido</span>
          <button
            onClick={() => cartOpen.set(false)}
            style={{ color: "#9ca3af", background: "none", border: "none", fontSize: 22, cursor: "pointer", lineHeight: 1 }}
          >
            ✕
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
          {items.length === 0 ? (
            <div style={{ color: "#6b7280", textAlign: "center", marginTop: 40 }}>
              <div style={{ fontSize: 40 }}>🌹</div>
              <div style={{ marginTop: 8 }}>Seu carrinho está vazio</div>
            </div>
          ) : (
            items.map(item => (
              <div
                key={`${item.id}-${item.size}`}
                style={{
                  background: "rgba(212,175,55,0.05)",
                  border: "1px solid rgba(212,175,55,0.1)",
                  borderRadius: 12, padding: "14px 16px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ color: "#fff", fontWeight: 600, fontSize: 15 }}>{item.name}</div>
                    <div style={{ color: "#9ca3af", fontSize: 12 }}>{item.brand} · {item.size}ml</div>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id, item.size)}
                    style={{ color: "#ef4444", background: "none", border: "none", cursor: "pointer", fontSize: 16, padding: 0 }}
                  >
                    ✕
                  </button>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <button
                      onClick={() => updateQuantity(item.id, item.size, item.quantity - 1)}
                      style={qtyBtnStyle}
                    >−</button>
                    <span style={{ color: "#fff", width: 24, textAlign: "center" }}>{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.size, item.quantity + 1)}
                      style={qtyBtnStyle}
                    >+</button>
                  </div>
                  <span style={{ color: "#d4af37", fontWeight: 600 }}>
                    R$ {(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div style={{ padding: "16px 24px", borderTop: "1px solid rgba(212,175,55,0.15)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <span style={{ color: "#9ca3af" }}>Total</span>
              <span style={{ color: "#d4af37", fontWeight: 700, fontSize: 20 }}>
                R$ {total.toFixed(2)}
              </span>
            </div>
            <button
              onClick={onCheckout}
              style={{
                width: "100%",
                background: "linear-gradient(135deg, #d4af37, #b8972e)",
                color: "#1a1a2e",
                border: "none", borderRadius: 12,
                padding: "14px", fontWeight: 700,
                fontSize: 16, cursor: "pointer",
              }}
            >
              Finalizar Pedido →
            </button>
            <button
              onClick={clearCart}
              style={{
                width: "100%", marginTop: 8,
                background: "none", border: "1px solid rgba(239,68,68,0.3)",
                color: "#ef4444", borderRadius: 12,
                padding: "10px", cursor: "pointer", fontSize: 13,
              }}
            >
              Limpar carrinho
            </button>
          </div>
        )}
      </div>
    </>
  );
}

const qtyBtnStyle: React.CSSProperties = {
  background: "rgba(212,175,55,0.1)",
  border: "1px solid rgba(212,175,55,0.2)",
  color: "#d4af37",
  width: 28, height: 28,
  borderRadius: 6,
  cursor: "pointer",
  fontSize: 16, lineHeight: 1,
  display: "flex", alignItems: "center", justifyContent: "center",
};

// ─── Modal de checkout ────────────────────────────────────────────────────────
function CheckoutModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const items = useStore(cartItems);
  const total = useStore(cartTotal);
  const [form, setForm] = useState<CheckoutForm>({
    name: "", phone: "", address: "", notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(field: keyof CheckoutForm, value: string) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.phone || !form.address) {
      setError("Por favor preencha nome, telefone e endereço.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/pedido", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer: form, items, total }),
      });
      if (!res.ok) throw new Error("Erro ao enviar pedido");
      clearCart();
      cartOpen.set(false);
      onSuccess();
    } catch {
      setError("Erro ao enviar pedido. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.75)", zIndex: 60,
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 16, backdropFilter: "blur(4px)",
      }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          background: "#0f0f1a",
          border: "1px solid rgba(212,175,55,0.3)",
          borderRadius: 20, padding: "32px",
          width: "100%", maxWidth: 480,
          maxHeight: "90vh", overflowY: "auto",
        }}
      >
        <h2 style={{ color: "#d4af37", fontWeight: 700, fontSize: 22, margin: "0 0 8px" }}>
          Finalizar Pedido
        </h2>
        <p style={{ color: "#9ca3af", fontSize: 14, margin: "0 0 24px" }}>
          {items.length} {items.length === 1 ? "item" : "itens"} · Total:{" "}
          <strong style={{ color: "#d4af37" }}>R$ {total.toFixed(2)}</strong>
        </p>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {(
            [
              { field: "name", label: "Seu nome *", placeholder: "Nome completo", type: "text" },
              { field: "phone", label: "Telefone *", placeholder: "(11) 99999-9999", type: "tel" },
              { field: "address", label: "Endereço de entrega *", placeholder: "Rua, número, bairro, cidade", type: "text" },
              { field: "notes", label: "Observações", placeholder: "Ex: apartamento, ponto de referência...", type: "text" },
            ] as const
          ).map(({ field, label, placeholder, type }) => (
            <div key={field}>
              <label style={{ color: "#d4af37", fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6 }}>
                {label}
              </label>
              <input
                type={type}
                placeholder={placeholder}
                value={form[field]}
                onChange={e => handleChange(field, e.target.value)}
                style={{
                  width: "100%", boxSizing: "border-box",
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(212,175,55,0.2)",
                  borderRadius: 10, padding: "12px 14px",
                  color: "#fff", fontSize: 15,
                  outline: "none",
                }}
              />
            </div>
          ))}

          {error && (
            <div style={{ color: "#ef4444", fontSize: 14, background: "rgba(239,68,68,0.1)", padding: "10px 14px", borderRadius: 8 }}>
              {error}
            </div>
          )}

          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1, background: "none",
                border: "1px solid rgba(156,163,175,0.3)",
                color: "#9ca3af", borderRadius: 12,
                padding: "13px", cursor: "pointer", fontSize: 15,
              }}
            >
              Voltar
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                flex: 2,
                background: loading ? "rgba(212,175,55,0.4)" : "linear-gradient(135deg, #d4af37, #b8972e)",
                color: "#1a1a2e", border: "none",
                borderRadius: 12, padding: "13px",
                fontWeight: 700, fontSize: 15,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "Enviando..." : "Confirmar Pedido ✓"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Tela de sucesso ──────────────────────────────────────────────────────────
function SuccessScreen({ onBack }: { onBack: () => void }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "#0a0a14", zIndex: 70, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
      <div style={{ fontSize: 72 }}>🎉</div>
      <h2 style={{ color: "#d4af37", fontSize: 28, fontWeight: 700, margin: 0 }}>Pedido Recebido!</h2>
      <p style={{ color: "#9ca3af", textAlign: "center", maxWidth: 320, lineHeight: 1.6 }}>
        Seu pedido foi enviado com sucesso. Entraremos em contato em breve para confirmar a entrega.
      </p>
      <button
        onClick={onBack}
        style={{
          marginTop: 8,
          background: "linear-gradient(135deg, #d4af37, #b8972e)",
          color: "#1a1a2e", border: "none",
          borderRadius: 12, padding: "14px 32px",
          fontWeight: 700, fontSize: 16, cursor: "pointer",
        }}
      >
        Continuar Comprando
      </button>
    </div>
  );
}

// ─── Página principal ─────────────────────────────────────────────────────────
function LojaPage() {
  const count = useStore(cartCount);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  return (
    <>
      <Head>
        <title>Perfumaria Premium</title>
        <meta name="description" content="Perfumes originais com os melhores preços" />
      </Head>

      <div style={{ minHeight: "100vh", background: "#0a0a14", fontFamily: "Inter, sans-serif" }}>
        {/* Header */}
        <header
          style={{
            borderBottom: "1px solid rgba(212,175,55,0.15)",
            padding: "0 24px",
            position: "sticky", top: 0, zIndex: 30,
            backdropFilter: "blur(12px)",
            background: "rgba(10,10,20,0.85)",
          }}
        >
          <div style={{ maxWidth: 1100, margin: "0 auto", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <span style={{ color: "#d4af37", fontSize: 22, fontWeight: 700, letterSpacing: 1 }}>
                🌹 Perfumaria Premium
              </span>
            </div>
            <button
              onClick={() => cartOpen.set(true)}
              style={{
                position: "relative",
                background: "rgba(212,175,55,0.1)",
                border: "1px solid rgba(212,175,55,0.3)",
                color: "#d4af37", borderRadius: 10,
                padding: "8px 18px",
                cursor: "pointer", fontSize: 15, fontWeight: 600,
                display: "flex", alignItems: "center", gap: 8,
              }}
            >
              🛒 Carrinho
              {count > 0 && (
                <span style={{
                  position: "absolute", top: -8, right: -8,
                  background: "#d4af37", color: "#1a1a2e",
                  borderRadius: "50%", width: 20, height: 20,
                  fontSize: 12, fontWeight: 700,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {count}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Hero */}
        <div style={{ textAlign: "center", padding: "56px 24px 40px" }}>
          <div style={{ color: "#d4af37", fontSize: 13, letterSpacing: 4, textTransform: "uppercase", fontWeight: 600, marginBottom: 16 }}>
            Coleção Exclusiva
          </div>
          <h1 style={{ color: "#fff", fontSize: "clamp(28px, 5vw, 48px)", fontWeight: 800, margin: "0 0 16px", lineHeight: 1.2 }}>
            Perfumes Originais
          </h1>
          <p style={{ color: "#9ca3af", fontSize: 16, maxWidth: 480, margin: "0 auto" }}>
            Escolha seu perfume favorito, selecione o tamanho e finalize seu pedido. Entrega para todo o Brasil.
          </p>
        </div>

        {/* Grid de perfumes */}
        <div
          style={{
            maxWidth: 1100, margin: "0 auto", padding: "0 24px 80px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: 20,
          }}
        >
          {perfumes.map(p => (
            <PerfumeCard key={p.id} perfume={p} />
          ))}
        </div>

        {/* Footer */}
        <footer style={{ borderTop: "1px solid rgba(212,175,55,0.1)", padding: "24px", textAlign: "center" }}>
          <span style={{ color: "#4b5563", fontSize: 13 }}>
            © 2025 Perfumaria Premium · Todos os direitos reservados
          </span>
        </footer>
      </div>

      <CartSidebar onCheckout={() => { cartOpen.set(false); setShowCheckout(true); }} />

      {showCheckout && (
        <CheckoutModal
          onClose={() => setShowCheckout(false)}
          onSuccess={() => { setShowCheckout(false); setShowSuccess(true); }}
        />
      )}

      {showSuccess && <SuccessScreen onBack={() => setShowSuccess(false)} />}
    </>
  );
}

export default LojaPage;
