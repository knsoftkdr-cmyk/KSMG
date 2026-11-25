const FIELDS = [
  ['chest', 'Chest'], ['waist', 'Waist'], ['hip', 'Hip'],
  ['shoulder', 'Shoulder'], ['sleeve', 'Sleeve'], ['length', 'Length'],
];

export default function Measurements({ value, onChange }) {
  return (
    <div className="ds-field">
      <span>My measurements (cm, optional)</span>
      <div className="ds-sizes">
        {FIELDS.map(([k, n]) => (
          <label key={k}>{n}
            <input type="number" min="0" max="250" value={value[k] || ''}
              onChange={e => onChange({ ...value, [k]: e.target.value })} />
          </label>
        ))}
      </div>
    </div>
  );
}