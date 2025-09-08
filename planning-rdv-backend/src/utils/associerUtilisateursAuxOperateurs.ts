import mongoose from 'mongoose';
import User from '../models/User';
import Operateur from '../models/Operateur';

export async function associerUtilisateursAuxOperateurs() {
  const utilisateurs = await User.find();
  const operateurs = await Operateur.find();

  for (const operateur of operateurs) {
    operateur.utilisateurs = utilisateurs.map(u => new mongoose.Types.ObjectId(u._id));
    await operateur.save();
  }
  console.log('Tous les utilisateurs ont été associés à tous les opérateurs.');
}
