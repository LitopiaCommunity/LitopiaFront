import {
  counted,
  enumerate,
  plainText,
  quoted,
  readingTime,
  simplified,
  typeset,
} from './french-text';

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

describe('typeset', () => {
  it('garde les guillemets et la ponctuation avec leurs mots', () => {
    expect(typeset('il a dit : « Venez ! » et ils sont venus')).toBe(
      'il a dit\u00a0: «\u00a0Venez\u00a0!\u00a0» et ils sont venus',
    );
  });

  it('courbe les apostrophes, même devant un lien', () => {
    expect(typeset("L'assaut de l'")).toBe('L’assaut de l’');
    expect(typeset("un bloc de 5' et 'rien'")).toBe("un bloc de 5' et 'rien’");
  });

  it('ne coupe pas une date', () => {
    expect(typeset('Du 28 juin 2020 au 1er août 2021, puis 3 marsouins')).toBe(
      'Du 28\u00a0juin\u00a02020 au 1er\u00a0août\u00a02021, puis 3 marsouins',
    );
  });

  it('ne coupe pas une heure', () => {
    expect(typeset('17 septembre 2022, 20 h, avec 20 habitants')).toBe(
      '17\u00a0septembre\u00a02022, 20\u00a0h, avec 20 habitants',
    );
  });

  it('ne coupe pas un nombre, ni ne touche aux dates en chiffres', () => {
    expect(typeset('de 5 000 à 40 000 blocs, le 28 06 2020')).toBe(
      'de 5\u00a0000 à 40\u00a0000 blocs, le 28 06 2020',
    );
  });
});

describe('simplified', () => {
  it('retire les accents et les majuscules', () => {
    expect(simplified(' Mégà_Stunt ')).toBe('mega_stunt');
  });
});

describe('readingTime', () => {
  it('compte les mots, jamais moins d’une minute', () => {
    expect(readingTime('[mumix](mumix) ouvre.')).toBe('1 min de lecture');
    expect(readingTime('mot '.repeat(1100))).toBe('5 min de lecture');
  });
});
