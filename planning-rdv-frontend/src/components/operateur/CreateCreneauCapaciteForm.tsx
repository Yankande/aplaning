import React, { useState, useEffect } from 'react';
import { Button, Card, Form, Input, DatePicker, TimePicker, Select, message, InputNumber, Typography, Space, Alert } from 'antd';
import { CalendarOutlined, UserOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { TypeRendezVousResponse, ApiResponse } from '@/types';
import apiService from '@/services/api.service';
import advancedFormat from 'dayjs/plugin/advancedFormat';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import isBetween from 'dayjs/plugin/isBetween';
import weekOfYear from 'dayjs/plugin/weekOfYear';
import weekday from 'dayjs/plugin/weekday';
import localeData from 'dayjs/plugin/localeData';
import 'dayjs/locale/fr';

dayjs.extend(advancedFormat);
dayjs.extend(customParseFormat);
dayjs.extend(isBetween);
dayjs.extend(weekday);
dayjs.extend(weekOfYear);
dayjs.extend(localeData);
dayjs.locale('fr');

const { Title } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

interface CreneauFormValues {
  typeRdvId: string;
  dateHeure: dayjs.Dayjs;
  duree: number;
  capaciteMax: number;
  description?: string;
}

const CreateCreneauForm: React.FC = () => {
  const [form] = Form.useForm<CreneauFormValues>();
  const [typesRdv, setTypesRdv] = useState<TypeRendezVousResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [createMode, setCreateMode] = useState<'single' | 'multiple'>('single');
  const [creneauxGeneres, setCreneauxGeneres] = useState<any[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  // Chargement des types de rendez-vous
  useEffect(() => {
    const fetchTypesRdv = async () => {
      try {
        const response = await apiService.getOperatorTypesRdv();
        if (response?.success && Array.isArray(response.data)) {
          setTypesRdv(response.data);
        } else {
          message.error('Impossible de charger les types de rendez-vous');
        }
      } catch (error) {
      //  console.error('Erreur lors du chargement des types de RDV:', error);
        message.error('Erreur lors du chargement des types de rendez-vous');
      }
    };

    fetchTypesRdv();
  }, []);

  // Mise à jour du type de rendez-vous sélectionné
  const handleTypeRdvChange = (typeId: string) => {
    const selected = typesRdv.find(type => type._id === typeId);
    
    if (selected) {
      // Mettre à jour la durée par défaut
      form.setFieldsValue({
        duree: selected.duree || 30,
      });
    }
  };

  // Génération de créneaux multiples
  const generateCreneaux = (values: any) => {
    const { dateRange, timeRange, jours, intervalle, duree, capaciteMax, typeRdvId } = values;
    
    if (!dateRange || !timeRange || !jours || !intervalle || !duree || !typeRdvId) {
      message.error('Veuillez remplir tous les champs requis');
      return [];
    }
    
    const startDate = dateRange[0].startOf('day');
    const endDate = dateRange[1].endOf('day');
    const startTime = timeRange[0];
    const endTime = timeRange[1];
    
    const startHour = startTime.hour();
    const startMinute = startTime.minute();
    const endHour = endTime.hour();
    const endMinute = endTime.minute();
    
    // Convertir les jours sélectionnés (0 = Lundi, 6 = Dimanche dans dayjs)
    const selectedDays = jours.map((day: number) => day);
    
    const creneaux = [];
    let currentDate = startDate.clone();
    
    // Parcourir chaque jour dans la plage de dates
    while (currentDate.isBefore(endDate) || currentDate.isSame(endDate, 'day')) {
      const currentDayOfWeek = currentDate.day(); // 0 = Dimanche, 6 = Samedi dans dayjs
      const adjustedDay = currentDayOfWeek === 0 ? 6 : currentDayOfWeek - 1; // Convertir en 0 = Lundi, 6 = Dimanche
      
      // Vérifier si le jour actuel est inclus dans les jours sélectionnés
      if (selectedDays.includes(adjustedDay)) {
        // Générer les créneaux pour ce jour
        let currentTime = currentDate.hour(startHour).minute(startMinute);
        const endTimeForDay = currentDate.hour(endHour).minute(endMinute);
        
        while (currentTime.isBefore(endTimeForDay)) {
          creneaux.push({
            typeRdvId,
            dateHeure: currentTime.toDate(),
            duree,
            capaciteMax,
            dateHeureFormatted: currentTime.format('DD/MM/YYYY HH:mm')
          });
          
          // Ajouter l'intervalle en minutes
          currentTime = currentTime.add(intervalle, 'minute');
        }
      }
      
      // Passer au jour suivant
      currentDate = currentDate.add(1, 'day');
    }
    
    return creneaux;
  };

  // Soumission du formulaire
  const handleSubmit = async (values: any) => {
    try {
      setLoading(true);
      
      if (createMode === 'single') {
        // Création d'un créneau unique
        const creneauData = {
          typeRdvId: values.typeRdvId,
          dateHeure: values.dateHeure.toISOString(),
          duree: values.duree,
          capaciteMax: values.capaciteMax,
          description: values.description || ''
        };
        
        const response = await apiService.post<ApiResponse<any>>('/creneaux-capacite', creneauData);
        
        if (response?.success) {
          message.success('Créneau créé avec succès');
          form.resetFields();
        } else {
          message.error(response?.message || 'Erreur lors de la création du créneau');
        }
      } else {
        // Création de créneaux multiples
        if (creneauxGeneres.length === 0) {
          message.error('Aucun créneau à créer');
          return;
        }
        
        const creneauxData = creneauxGeneres.map(creneau => ({
          typeRdvId: creneau.typeRdvId,
          dateHeure: new Date(creneau.dateHeure).toISOString(),
          duree: creneau.duree,
          capaciteMax: creneau.capaciteMax,
          description: values.description || ''
        }));
        
        const response = await apiService.post<ApiResponse<any>>('/creneaux-capacite/batch', { creneaux: creneauxData });
        
        if (response?.success) {
          message.success(`${creneauxData.length} créneaux créés avec succès`);
          setCreneauxGeneres([]);
          setShowPreview(false);
          form.resetFields();
        } else {
          message.error(response?.message || 'Erreur lors de la création des créneaux');
        }
      }
    } catch (error: any) {
    //  console.error('Erreur lors de la création des créneaux:', error);
      message.error(error?.message || 'Erreur lors de la création des créneaux');
    } finally {
      setLoading(false);
    }
  };

  // Prévisualisation des créneaux multiples
  const handlePreview = () => {
    try {
      const values = form.getFieldsValue();
      const creneaux = generateCreneaux(values);
      
      if (creneaux.length === 0) {
        message.warning('Aucun créneau généré avec ces paramètres');
        return;
      }
      
      setCreneauxGeneres(creneaux);
      setShowPreview(true);
      
      message.info(`${creneaux.length} créneaux générés`);
    } catch (error) {
    //  console.error('Erreur lors de la génération des créneaux:', error);
      message.error('Erreur lors de la prévisualisation des créneaux');
    }
  };

  return (
    <Card title={<Title level={4}>Création de créneaux avec capacité</Title>} className="mb-6">
      <div className="mb-4">
        <Button.Group>
          <Button 
            type={createMode === 'single' ? 'primary' : 'default'} 
            onClick={() => setCreateMode('single')}
            icon={<CalendarOutlined />}
          >
            Créneau unique
          </Button>
          <Button 
            type={createMode === 'multiple' ? 'primary' : 'default'} 
            onClick={() => setCreateMode('multiple')}
            icon={<CalendarOutlined />}
          >
            Créneaux multiples
          </Button>
        </Button.Group>
      </div>
      
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          duree: 30,
          capaciteMax: 5,
          intervalle: 30,
          jours: [1, 2, 3, 4, 5] // Du lundi au vendredi par défaut
        }}
      >
        <Form.Item
          name="typeRdvId"
          label="Type de rendez-vous"
          rules={[{ required: true, message: 'Veuillez sélectionner un type de rendez-vous' }]}
        >
          <Select 
            placeholder="Sélectionner un type de rendez-vous" 
            onChange={handleTypeRdvChange}
            loading={typesRdv.length === 0}
          >
            {typesRdv.map(type => (
              <Option key={type._id} value={type._id}>{type.nom}</Option>
            ))}
          </Select>
        </Form.Item>
        
        {createMode === 'single' ? (
          <>
            <Form.Item
              name="dateHeure"
              label="Date et heure"
              rules={[{ required: true, message: 'Veuillez sélectionner une date et une heure' }]}
            >
              <DatePicker 
                showTime={{ format: 'HH:mm' }} 
                format="DD/MM/YYYY HH:mm" 
                placeholder="Sélectionner la date et l'heure"
                style={{ width: '100%' }}
              />
            </Form.Item>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Form.Item
                name="duree"
                label="Durée (minutes)"
                rules={[{ required: true, message: 'Veuillez spécifier la durée' }]}
              >
                <InputNumber min={5} max={240} style={{ width: '100%' }} />
              </Form.Item>
              
              <Form.Item
                name="capaciteMax"
                label="Capacité maximale"
                rules={[{ required: true, message: 'Veuillez spécifier la capacité' }]}
              >
                <InputNumber 
                  min={1} 
                  max={100} 
                  style={{ width: '100%' }}
                  addonAfter={<UserOutlined />} 
                />
              </Form.Item>
            </div>
            
            <Form.Item
              name="description"
              label="Description (optionnelle)"
            >
              <Input.TextArea rows={2} />
            </Form.Item>
          </>
        ) : (
          <>
            <Form.Item
              name="dateRange"
              label="Période"
              rules={[{ required: true, message: 'Veuillez sélectionner une période' }]}
            >
              <RangePicker 
                format="DD/MM/YYYY"
                style={{ width: '100%' }}
              />
            </Form.Item>
            
            <Form.Item
              name="timeRange"
              label="Plage horaire"
              rules={[{ required: true, message: 'Veuillez sélectionner une plage horaire' }]}
            >
              <TimePicker.RangePicker 
                format="HH:mm" 
                style={{ width: '100%' }}
              />
            </Form.Item>
            
            <Form.Item
              name="jours"
              label="Jours de la semaine"
              rules={[{ required: true, message: 'Veuillez sélectionner au moins un jour' }]}
            >
              <Select
                mode="multiple"
                placeholder="Sélectionner les jours"
                style={{ width: '100%' }}
                options={[
                  { label: 'Lundi', value: 0 },
                  { label: 'Mardi', value: 1 },
                  { label: 'Mercredi', value: 2 },
                  { label: 'Jeudi', value: 3 },
                  { label: 'Vendredi', value: 4 },
                  { label: 'Samedi', value: 5 },
                  { label: 'Dimanche', value: 6 }
                ]}
              />
            </Form.Item>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Form.Item
                name="intervalle"
                label="Intervalle (minutes)"
                rules={[{ required: true, message: 'Veuillez spécifier l\'intervalle' }]}
              >
                <InputNumber min={5} max={120} style={{ width: '100%' }} />
              </Form.Item>
              
              <Form.Item
                name="duree"
                label="Durée (minutes)"
                rules={[{ required: true, message: 'Veuillez spécifier la durée' }]}
              >
                <InputNumber min={5} max={240} style={{ width: '100%' }} />
              </Form.Item>
              
              <Form.Item
                name="capaciteMax"
                label="Capacité maximale"
                rules={[{ required: true, message: 'Veuillez spécifier la capacité' }]}
              >
                <InputNumber 
                  min={1} 
                  max={100} 
                  style={{ width: '100%' }}
                  addonAfter={<UserOutlined />} 
                />
              </Form.Item>
            </div>
            
            <Form.Item
              name="description"
              label="Description (optionnelle)"
            >
              <Input.TextArea rows={2} />
            </Form.Item>
            
            <Button 
              type="dashed" 
              onClick={handlePreview} 
              icon={<CalendarOutlined />}
              style={{ marginBottom: 16 }}
            >
              Prévisualiser les créneaux
            </Button>
            
            {showPreview && creneauxGeneres.length > 0 && (
              <div className="bg-gray-50 p-4 rounded mb-4 max-h-60 overflow-auto">
                <div className="flex justify-between mb-2">
                  <span className="font-medium">{creneauxGeneres.length} créneaux générés</span>
                  <Button 
                    type="text" 
                    size="small" 
                    danger 
                    onClick={() => setShowPreview(false)}
                  >
                    Fermer
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {creneauxGeneres.slice(0, 50).map((creneau, index) => (
                    <div key={index} className="bg-white p-2 rounded border text-xs">
                      {creneau.dateHeureFormatted} ({creneau.duree} min)
                    </div>
                  ))}
                </div>
                {creneauxGeneres.length > 50 && (
                  <Alert
                    message={`${creneauxGeneres.length - 50} autres créneaux non affichés`}
                    type="info"
                    showIcon
                    className="mt-2"
                  />
                )}
              </div>
            )}
          </>
        )}
        
        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>
              {createMode === 'single' ? 'Créer le créneau' : 'Créer les créneaux'}
            </Button>
            <Button onClick={() => form.resetFields()}>Réinitialiser</Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default CreateCreneauForm;
