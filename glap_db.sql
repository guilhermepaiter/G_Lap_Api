-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Tempo de geração: 04/05/2026 às 16:25
-- Versão do servidor: 10.4.32-MariaDB
-- Versão do PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Banco de dados: `glap_db`
--

-- --------------------------------------------------------

--
-- Estrutura para tabela `clientes`
--

CREATE TABLE IF NOT EXISTS `clientes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nome_completo` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `senha_hash` varchar(255) NOT NULL,
  `cpf` varchar(11) DEFAULT NULL,
  `telefone` varchar(20) DEFAULT NULL,
  `data_nascimento` date DEFAULT NULL,
  `cep` varchar(8) DEFAULT NULL,
  `uf` char(2) DEFAULT NULL,
  `cidade` varchar(100) DEFAULT NULL,
  `bairro` varchar(100) DEFAULT NULL,
  `rua` varchar(255) DEFAULT NULL,
  `numero` varchar(20) DEFAULT NULL,
  `complemento` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `cpf` (`cpf`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Despejando dados para a tabela `clientes`
--

INSERT INTO `clientes` (`id`, `nome_completo`, `email`, `senha_hash`, `cpf`, `telefone`, `data_nascimento`, `cep`, `uf`, `cidade`, `bairro`, `rua`, `numero`, `complemento`) VALUES
(1, 'Guilherme Cervantes Paiter', 'guipaiter@gmail.com', '$2b$10$ijGoOmbqNwRYKHofAPq2UOI4cKrOXnt64gnmnL7Yql/WwKLKMky6e', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Estrutura para tabela `itens_pedido`
--

CREATE TABLE IF NOT EXISTS `itens_pedido` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `pedido_id` int(11) DEFAULT NULL,
  `produto_id` int(11) DEFAULT NULL,
  `quantidade` int(11) NOT NULL,
  `preco_unitario` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_item_pedido` (`pedido_id`),
  KEY `fk_item_produto` (`produto_id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `pedidos`
--

CREATE TABLE IF NOT EXISTS `pedidos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cliente_id` int(11) DEFAULT NULL,
  `valor_total` decimal(10,2) NOT NULL,
  `status` varchar(50) DEFAULT 'Pendente',
  `metodo_pagamento` varchar(50) DEFAULT NULL,
  `data_pedido` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_pedido_cliente` (`cliente_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `produtos`
--

CREATE TABLE IF NOT EXISTS `produtos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(255) NOT NULL,
  `descricao` text DEFAULT NULL,
  `preco` decimal(10,2) NOT NULL,
  `imagem_url` varchar(255) DEFAULT NULL,
  `publisher` varchar(50) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Despejando dados para a tabela `produtos`
--

INSERT INTO `produtos` (`id`, `nome`, `descricao`, `preco`, `imagem_url`, `publisher`) VALUES
(1, 'Doki Doki Literature Club Plus+', 'Em Doki Doki Literature Club...', 200.00, 'https://http2.mlstatic.com/D_NQ_NP_2X_852914-MLA48744985521_012022-F.webp', 'Serenity Forge'),
(2, 'Hatsune Miku: Project Diva X (PS4)', 'Hatsune Miku: Project DIVA X...', 199.00, 'https://http2.mlstatic.com/D_NQ_NP_2X_851576-CBT75216249639_032024-F.webp', 'SEGA'),
(3, 'The Legend of Zelda: Breath of the Wild', 'A história começa, na verdade, cerca de 10 mil anos antes. Segundo as lendas passadas de geração em geração, uma grande guerra aconteceu entre as forças de Ganon e Hyrule, este lado defendido não só pelo exército real, como também pelas diferentes raças que habitam o reino. Entre os aliados estavam os Sheikah, uma tribo que trabalha a favor da família real pelas sombras desde tempos muito antigos. Usando uma mistura de magia e tecnologia, eles desenvolvem um exército de autômatos chamados de Guardiões, além de quatro enormes fortalezas armadas: as Divine Beasts. \r\n\r\nTodas as peças pareciam estar preparadas para o grande combate, exceto os poderes de Zelda. Sua última esperança é a Fonte da Sabedoria, onde só poderia visitar ao completar 17 anos. É o que ela faz em seu aniversário, acompanhada de Link e dos quatro Campeões, mas mais uma vez suas preces parecem ignoradas. Não há mais tempo, no entanto: enquanto o grupo retorna, Calamity Ganon finalmente desperta e começa seu ataque. Após aprender com sua derrota 10 mil anos atrás, seu primeiro objetivo é infectar os Guardiões e as Divine Beasts. Com estas poderosas ferramentas ao seu lado, ele rapidamente domina Hyrule, matando o Rei Rhoam e os quatro Campeões. Link e Zelda tentam fugir, mas são atacados por Guardiões. O rapaz, machucado e exausto, não consegue revidar, mas a princesa se coloca na sua frente, finalmente utilizando seus poderes divinos para proteger seu cavaleiro.\r\n\r\nO rapaz desmaia, prestes a morrer, quando Zelda ouve uma voz vinda da Master Sword, dizendo que ainda há esperança. A princesa ordena dois homens a levarem Link para o Santuário da Ressurreição, onde poderá se recuperar, enquanto ela vai até a Floresta de Korok para colocar a espada danificada de volta no pedestal para ser restaurada.\r\n\r\nApós 100 anos no Santuário da Ressurreição, Link acorda, com amnésia, guiado pela voz de Zelda. Seu objetivo: recuperar suas memórias e suas forças, ao mesmo tempo em que retoma o controle das Divine Beasts tudo em preparação para o grande confronto com Calamity Ganon, que continua preso pela princesa.', 329.90, 'https://http2.mlstatic.com/D_NQ_NP_732657-MLA99990199265_112025-O.webp', 'Nintendo');

--
-- Restrições para tabelas despejadas
--

--
-- Restrições para tabelas `itens_pedido`
--
ALTER TABLE `itens_pedido`
  ADD CONSTRAINT `fk_item_pedido` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_item_produto` FOREIGN KEY (`produto_id`) REFERENCES `produtos` (`id`);

--
-- Restrições para tabelas `pedidos`
--
ALTER TABLE `pedidos`
  ADD CONSTRAINT `fk_pedido_cliente` FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
