'use strict';
module.exports = (sequelize, DataTypes) => {
  const Incidence = sequelize.define('Incidence', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    hazardObservation: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    location: {
      type: DataTypes.STRING,
      allowNull: false
    },
    reportDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    reportTime: {
      type: DataTypes.TIME,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('pending', 'in-progress', 'closed'),
      defaultValue: 'pending'
    },
    severity: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
      defaultValue: 'medium'
    },
    reportedBy: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, {
    timestamps: true
  });

  Incidence.associate = function(models) {
    Incidence.hasMany(models.Query, { foreignKey: 'incidenceId', onDelete: 'CASCADE' });
  };

  return Incidence;
};
