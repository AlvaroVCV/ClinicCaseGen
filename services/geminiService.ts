import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

interface PatientProfile {
  age?: string;
  gender?: string;
  history?: string;
  lifestyle?: string;
}

export const generateClinicalCase = async (pathology: string, difficulty: string, options: PatientProfile = {}): Promise<string> => {
  const model = 'gemini-2.5-flash';

  const { age, gender, history, lifestyle } = options;
  let patientProfilePrompt = '';
  if (age || gender || history || lifestyle) {
    patientProfilePrompt = `
    Al crear el paciente, incorpora obligatoriamente las siguientes características. Si alguna no se especifica, invéntala de forma coherente:
    ${age ? `- **Rango de Edad:** ${age}\n` : ''}
    ${gender ? `- **Sexo:** ${gender}\n` : ''}
    ${history ? `- **Antecedentes Médicos Relevantes:** ${history}\n` : ''}
    ${lifestyle ? `- **Factores de Estilo de Vida:** ${lifestyle}\n` : ''}
    `;
  }
  
  const difficultyInstruction = {
      'Estudiante': 'Presenta el caso de una manera clásica y directa, ideal para alguien que está aprendiendo sobre la patología por primera vez. Evita complicaciones excesivas.',
      'Residente': 'Introduce un nivel de complejidad moderado. El paciente puede tener comorbilidades o una presentación ligeramente atípica que requiera un diagnóstico diferencial más amplio.',
      'Especialista': 'Crea un caso de alta complejidad. Puede ser una presentación muy rara de la enfermedad, comorbilidades significativas que complican el manejo, o un dilema diagnóstico que desafíe incluso a un experto.'
  }[difficulty] || 'Crea un caso estándar.';


  const prompt = `
    Eres un experto médico y educador, especializado en la creación de casos clínicos realistas y detallados para la formación de estudiantes de medicina y residentes.

    Tu tarea es generar un caso clínico completo y coherente basado en la siguiente patología: "${pathology}".
    
    **Nivel de Dificultad Solicitado:** ${difficulty}.
    **Instrucción de Dificultad:** ${difficultyInstruction}
    
    ${patientProfilePrompt}

    El caso clínico debe estar estructurado en las siguientes secciones, utilizando formato Markdown con títulos (##) para cada sección:

    ## Datos del Paciente
    - **Nombre:** (Inventa un nombre y apellido)
    - **Edad:** (Edad apropiada para la patología y el perfil solicitado)
    - **Sexo:** (Masculino/Femenino, según perfil solicitado)
    - **Ocupación:** (Relevante o no, inventa una)
    - **Antecedentes Personales Patológicos:** (Enfermedades previas, cirugías, alergias. Incorpora los antecedentes solicitados)
    - **Antecedentes Heredofamiliares:** (Enfermedades importantes en la familia)
    - **Hábitos:** (Tabaquismo, alcohol, etc. Incorpora los factores de estilo de vida solicitados)

    ## Contexto Situacional y Anamnesis
    Describe el motivo de la consulta y la historia de la enfermedad actual de forma narrativa. ¿Cómo y cuándo empezaron los síntomas? ¿Cómo han evolucionado? Incluye detalles relevantes que guíen hacia el diagnóstico.

    ## Examen Físico
    Proporciona los hallazgos del examen físico, incluyendo:
    - **Signos Vitales:** Presión Arterial (PA), Frecuencia Cardíaca (FC), Frecuencia Respiratoria (FR), Temperatura (T°), Saturación de O2 (SatO2).
    - **Examen General:** Apariencia general, estado de conciencia, hidratación, etc.
    - **Examen Segmentario:** Describe los hallazgos en cabeza y cuello, sistema cardiopulmonar, abdomen, extremidades y examen neurológico, enfocándote en los hallazgos pertinentes a la patología.

    ## Diagnósticos Sindromáticos
    Basado en la anamnesis y el examen físico, agrupa los signos y síntomas en síndromes clínicos. (Ej: Síndrome febril, Síndrome de insuficiencia cardíaca).

    ## Diagnóstico Etiológico
    Establece el diagnóstico definitivo, que debe ser la patología proporcionada: "${pathology}".

    ## Resultados de Exámenes
    Inventa resultados realistas para exámenes que ayuden a confirmar el diagnóstico (Laboratorio, Imágenes, etc.).

    ## Tratamiento y Plan
    Detalla el plan de manejo para el paciente (Medidas Generales, Tratamiento Farmacológico y no Farmacológico).

    ## Evolución
    Describe brevemente la evolución esperada del paciente con el tratamiento instaurado.

    Asegúrate de que toda la información sea clínicamente plausible, coherente y esté redactada en un lenguaje médico profesional y claro, ajustándose al nivel de dificultad solicitado.
    `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating content:", error);
    if (error instanceof Error) {
        return `Error al conectar con la API de Gemini: ${error.message}`;
    }
    return "Ocurrió un error desconocido al generar el caso clínico.";
  }
};

export const generateComplication = async (originalCase: string): Promise<string> => {
    const model = 'gemini-2.5-flash';
    const prompt = `
    Eres un experto médico intensivista y educador, simulando la evolución de un paciente.

    A continuación se presenta un caso clínico ya establecido:
    ---
    ${originalCase}
    ---

    Tu tarea es introducir una complicación médica plausible y relevante basada en el caso anterior. La complicación puede ser un efecto adverso del tratamiento, una progresión de la enfermedad base, o una infección secundaria.

    Genera una continuación del caso clínico que incluya:

    ## Evolución y Complicación
    - Describe narrativamente el cambio en el estado del paciente. ¿Qué nuevos síntomas o signos aparecieron? ¿Cuándo ocurrieron? (Ej: "Al tercer día de hospitalización, el paciente comienza con fiebre de 39°C y dificultad respiratoria progresiva.")

    ## Reevaluación del Examen Físico
    - Detalla los nuevos hallazgos en el examen físico que apunten a la complicación.

    ## Nuevos Exámenes Solicitados y Resultados
    - Indica qué nuevos exámenes de laboratorio o imágenes se solicitarían para investigar la complicación y proporciona resultados ficticios pero realistas que confirmen el nuevo diagnóstico.

    ## Diagnóstico de la Complicación
    - Establece claramente el diagnóstico de la nueva complicación. (Ej: "Neumonía nosocomial", "Shock séptico", "Insuficiencia renal aguda por nefrotoxicidad").

    ## Ajuste del Plan de Tratamiento
    - Describe cómo se modifica el plan de tratamiento original para manejar esta nueva complicación. Incluye nuevos medicamentos, ajustes de dosis, o procedimientos adicionales.

    Asegúrate de que la complicación sea coherente con la patología inicial y el tratamiento descrito. La redacción debe ser clara, profesional y mantener el tono educativo del caso original. Utiliza formato Markdown con títulos (##) para las secciones.
    `;

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error generating complication:", error);
        if (error instanceof Error) {
            return `Error al conectar con la API de Gemini: ${error.message}`;
        }
        return "Ocurrió un error desconocido al generar la complicación.";
    }
};