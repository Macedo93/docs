/**
 * Google Apps Script — Webhook para receber pedidos de perfumes
 *
 * COMO CONFIGURAR:
 * 1. Abra sua planilha Google Sheets
 * 2. Clique em "Extensões" → "Apps Script"
 * 3. Cole este código no editor
 * 4. Clique em "Implantar" → "Nova implantação"
 * 5. Tipo: "App da Web"
 * 6. Executar como: "Eu (seu email)"
 * 7. Quem tem acesso: "Qualquer pessoa"
 * 8. Copie a URL gerada e coloque em GOOGLE_SHEETS_WEBHOOK_URL no .env
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // Adiciona cabeçalhos na primeira vez
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Data/Hora",
        "Nome",
        "Telefone",
        "Endereço",
        "Observações",
        "Itens",
        "Total (R$)",
      ]);
      sheet.getRange(1, 1, 1, 7).setFontWeight("bold");
      sheet.getRange(1, 1, 1, 7).setBackground("#d4af37");
    }

    var data = JSON.parse(e.postData.contents);

    sheet.appendRow([
      data.data || new Date().toLocaleString("pt-BR"),
      data.nome || "",
      data.telefone || "",
      data.endereco || "",
      data.observacoes || "",
      data.itens || "",
      data.total || "",
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ success: true })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ error: err.message })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

// Teste manual: rode esta função para verificar se está funcionando
function testar() {
  var mockEvent = {
    postData: {
      contents: JSON.stringify({
        data: "16/05/2025 12:00:00",
        nome: "Cliente Teste",
        telefone: "(11) 99999-9999",
        endereco: "Rua Exemplo, 123, São Paulo",
        observacoes: "Teste",
        itens: "1x Sauvage Dior 60ml",
        total: "149.90",
      }),
    },
  };
  Logger.log(doPost(mockEvent).getContent());
}
