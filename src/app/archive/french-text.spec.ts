import { counted, enumerate, plainText, quoted } from './french-text';

describe('les textes français', () => {
  it('accorde les nombres', () => {
    expect(counted(0, 'événement')).toBe('0 événement');
    expect(counted(1, 'lieu', 'lieux')).toBe('1 lieu');
    expect(counted(307, 'lieu', 'lieux')).toBe('307 lieux');
  });

  it('énumère des noms, sans dépasser le nombre demandé', () => {
    expect(enumerate(['Dreidro'])).toBe('Dreidro');
    expect(enumerate(['Dreidro', 'Sekori', 'Torium'])).toBe(
      'Dreidro, Sekori et Torium',
    );
    expect(enumerate(['a', 'b', 'c', 'd'], 3)).toBe('a, b, c et un autre');
    expect(enumerate(['a', 'b', 'c', 'd', 'e'], 3)).toBe('a, b, c et 2 autres');
  });

  it('ne met pas deux fois des guillemets', () => {
    expect(quoted('Spawn')).toBe('«\u00a0Spawn\u00a0»');
    expect(quoted('« À qui appartient cette île ? »')).toBe(
      '« À qui appartient cette île ? »',
    );
    expect(quoted('Inscription « KOTOS » sous terre')).toBe(
      '«\u00a0Inscription “KOTOS” sous terre\u00a0»',
    );
  });

  it('retire les liens et la mise en forme, pas les pseudos à tirets bas', () => {
    expect(
      plainText('La **base** de [_Alexiis_](alexiis),\n\n*face* à la `mer`.'),
    ).toBe('La base de _Alexiis_, face à la mer.');
  });
});
