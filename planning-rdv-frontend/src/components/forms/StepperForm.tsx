import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  ChevronLeft, 
  ChevronRight, 
  Check,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';

// Composant Progress simple
const Progress: React.FC<{ value: number; className?: string }> = ({ value, className }) => (
  <div className={`w-full bg-gray-200 rounded-full h-2 ${className}`}>
    <div 
      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
      style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
    />
  </div>
);

interface FormField {
  id: string;
  type: 'text' | 'email' | 'tel' | 'date' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'file' | 'number';
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
  };
}

interface FormStep {
  id: string;
  titre: string;
  description: string;
  fields: FormField[];
}

interface FormTemplate {
  id: string;
  titre: string;
  description: string;
  etapes: FormStep[];
}

interface StepperFormProps {
  template: FormTemplate;
  onSubmit: (data: Record<string, any>) => void;
  onCancel?: () => void;
}

const StepperForm: React.FC<StepperFormProps> = ({ template, onSubmit, onCancel }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  // Créer le schéma de validation pour l'étape actuelle
  const createStepSchema = (step: FormStep) => {
    const schemaFields: Record<string, any> = {};
    
    step.fields.forEach(field => {
      let fieldSchema: any;
      
      switch (field.type) {
        case 'email':
          fieldSchema = z.string().email('Email invalide');
          break;
        case 'number':
          fieldSchema = z.coerce.number();
          break;
        case 'date':
          fieldSchema = z.string().min(1, 'Date requise');
          break;
        default:
          fieldSchema = z.string();
          
          if (field.validation?.minLength) {
            fieldSchema = fieldSchema.min(field.validation.minLength, 
              `Minimum ${field.validation.minLength} caractères`);
          }
          if (field.validation?.maxLength) {
            fieldSchema = fieldSchema.max(field.validation.maxLength, 
              `Maximum ${field.validation.maxLength} caractères`);
          }
          if (field.validation?.pattern) {
            fieldSchema = fieldSchema.regex(new RegExp(field.validation.pattern), 
              'Format invalide');
          }
      }
      
      if (!field.required) {
        fieldSchema = fieldSchema.optional();
      } else {
        fieldSchema = fieldSchema.min(1, `${field.label} est requis`);
      }
      
      schemaFields[field.id] = fieldSchema;
    });
    
    return z.object(schemaFields);
  };

  const currentStepData = template.etapes[currentStep];
  const stepSchema = createStepSchema(currentStepData);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    trigger
  } = useForm({
    resolver: zodResolver(stepSchema),
    defaultValues: formData
  });

  const progress = ((currentStep + 1) / template.etapes.length) * 100;

  const onStepSubmit = async (stepData: Record<string, any>) => {
    // Merger les données de cette étape avec les données existantes
    const newFormData = { ...formData, ...stepData };
    setFormData(newFormData);
    
    // Marquer cette étape comme complétée
    setCompletedSteps(prev => new Set([...prev, currentStep]));

    // Si c'est la dernière étape, soumettre le formulaire complet
    if (currentStep === template.etapes.length - 1) {
      onSubmit(newFormData);
    } else {
      // Sinon, passer à l'étape suivante
      setCurrentStep(currentStep + 1);
    }
  };

  const goToPreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = async (stepIndex: number) => {
    // Valider l'étape actuelle avant de permettre la navigation
    const isValid = await trigger();
    if (isValid || stepIndex < currentStep) {
      setCurrentStep(stepIndex);
    }
  };

  const renderField = (field: FormField) => {
    const fieldError = errors[field.id];
    const fieldValue = watch(field.id);

    switch (field.type) {
      case 'textarea':
        return (
          <div key={field.id}>
            <Label htmlFor={field.id} className="text-sm">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Textarea
              id={field.id}
              {...register(field.id)}
              placeholder={field.placeholder}
              className={`mt-1 text-sm ${fieldError ? 'border-red-500' : ''}`}
            />
            {fieldError && (
              <p className="text-xs sm:text-sm text-red-500 mt-1">{fieldError.message as string}</p>
            )}
          </div>
        );

      case 'select':
        return (
          <div key={field.id}>
            <Label htmlFor={field.id} className="text-sm">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Select
              value={fieldValue as string || ''}
              onValueChange={(value: string) => setValue(field.id, value)}
            >
              <SelectTrigger className={`mt-1 h-9 sm:h-10 text-sm ${fieldError ? 'border-red-500' : ''}`}>
                <SelectValue placeholder={field.placeholder} />
              </SelectTrigger>
              <SelectContent className="text-sm">
                {field.options?.map((option, idx) => (
                  <SelectItem key={idx} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldError && (
              <p className="text-xs sm:text-sm text-red-500 mt-1">{fieldError.message as string}</p>
            )}
          </div>
        );

      case 'radio':
        return (
          <div key={field.id}>
            <Label className="text-sm">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <div className={`mt-1 space-y-1.5 sm:space-y-2 ${fieldError ? 'border border-red-500 p-2 rounded' : ''}`}>
              {field.options?.map((option, idx) => (
                <div key={idx} className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id={`${field.id}-${idx}`}
                    value={option}
                    {...register(field.id)}
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600"
                  />
                  <Label htmlFor={`${field.id}-${idx}`} className="text-xs sm:text-sm">{option}</Label>
                </div>
              ))}
            </div>
            {fieldError && (
              <p className="text-xs sm:text-sm text-red-500 mt-1">{fieldError.message as string}</p>
            )}
          </div>
        );

      case 'checkbox':
        return (
          <div key={field.id}>
            <Label className="text-sm">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <div className="mt-1 space-y-1.5 sm:space-y-2">
              {field.options?.map((option, idx) => {
                const currentValues = Array.isArray(fieldValue) ? fieldValue : [];
                return (
                  <div key={idx} className="flex items-center space-x-2">
                    <Checkbox
                      id={`${field.id}-${idx}`}
                      checked={currentValues.includes(option)}
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setValue(field.id, [...currentValues, option]);
                        } else {
                          setValue(field.id, currentValues.filter((v: string) => v !== option));
                        }
                      }}
                    />
                    <Label htmlFor={`${field.id}-${idx}`} className="text-xs sm:text-sm">{option}</Label>
                  </div>
                );
              })}
            </div>
            {fieldError && (
              <p className="text-xs sm:text-sm text-red-500 mt-1">{fieldError.message as string}</p>
            )}
          </div>
        );

      case 'file':
        return (
          <div key={field.id}>
            <Label htmlFor={field.id} className="text-sm">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Input
              id={field.id}
              type="file"
              {...register(field.id)}
              className={`mt-1 text-xs sm:text-sm h-9 sm:h-10 py-1.5 ${fieldError ? 'border-red-500' : ''}`}
            />
            {fieldError && (
              <p className="text-xs sm:text-sm text-red-500 mt-1">{fieldError.message as string}</p>
            )}
          </div>
        );

      default:
        return (
          <div key={field.id}>
            <Label htmlFor={field.id} className="text-sm">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Input
              id={field.id}
              type={field.type}
              {...register(field.id)}
              placeholder={field.placeholder}
              className={`mt-1 text-sm h-9 sm:h-10 ${fieldError ? 'border-red-500' : ''}`}
            />
            {fieldError && (
              <p className="text-xs sm:text-sm text-red-500 mt-1">{fieldError.message as string}</p>
            )}
          </div>
        );
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-2 sm:px-4 sm:p-6">
      <Card className="overflow-hidden">
        <CardHeader className="px-4 py-5 sm:p-6">
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
            {template.titre}
          </CardTitle>
          {template.description && (
            <p className="text-sm sm:text-base text-gray-600">{template.description}</p>
          )}
        </CardHeader>
        
        <CardContent className="px-4 py-5 sm:p-6">
          {/* Barre de progression */}
          <div className="mb-6 sm:mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs sm:text-sm font-medium">
                Étape {currentStep + 1} sur {template.etapes.length}
              </span>
              <span className="text-xs sm:text-sm text-gray-500">
                {Math.round(progress)}% complété
              </span>
            </div>
            <Progress value={progress} className="h-1.5 sm:h-2" />
          </div>

          {/* Stepper */}
          <div className="flex flex-wrap justify-center sm:justify-between mb-8 gap-3">
            {template.etapes.map((etape, index) => {
              const isCompleted = completedSteps.has(index);
              const isCurrent = index === currentStep;
              const isAccessible = index <= currentStep || completedSteps.has(index);

              return (
                <div key={etape.id} className="flex items-center">
                  <button
                    onClick={() => isAccessible && goToStep(index)}
                    disabled={!isAccessible}
                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-medium transition-colors ${
                      isCompleted
                        ? 'bg-green-600 text-white'
                        : isCurrent
                        ? 'bg-blue-600 text-white'
                        : isAccessible
                        ? 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {isCompleted ? <Check className="w-4 h-4 sm:w-5 sm:h-5" /> : index + 1}
                  </button>
                  <div className="ml-2 sm:ml-3 hidden xs:block">
                    <p className={`text-xs sm:text-sm font-medium truncate max-w-[60px] sm:max-w-none ${
                      isCurrent ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-500'
                    }`}>
                      {etape.titre}
                    </p>
                  </div>
                  {index < template.etapes.length - 1 && (
                    <div className="w-4 sm:w-8 h-px bg-gray-300 mx-2 sm:mx-4 hidden sm:block" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Contenu de l'étape */}
          <form onSubmit={handleSubmit(onStepSubmit)} className="space-y-6">
            <div className="border-l-4 border-blue-500 pl-3 sm:pl-4">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                {currentStepData.titre}
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 mt-0.5 sm:mt-1">
                {currentStepData.description}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {currentStepData.fields.map(field => (
                <div key={field.id} className={field.type === 'textarea' ? 'col-span-1 md:col-span-2' : 'col-span-1'}>
                  <div className="space-y-1.5 sm:space-y-2">
                    {renderField(field)}
                  </div>
                </div>
              ))}
            </div>

            {/* Navigation */}
            <div className="flex flex-col-reverse sm:flex-row justify-between gap-3 sm:gap-0 pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={currentStep === 0 ? onCancel : goToPreviousStep}
                disabled={currentStep === 0 && !onCancel}
                className="w-full sm:w-auto"
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                {currentStep === 0 ? 'Annuler' : 'Précédent'}
              </Button>

              <Button type="submit" className="w-full sm:w-auto">
                {currentStep === template.etapes.length - 1 ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Soumettre
                  </>
                ) : (
                  <>
                    Suivant
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default StepperForm;
